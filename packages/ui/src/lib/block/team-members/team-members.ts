import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  numberAttribute,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  required,
  validate,
} from '@angular/forms/signals';
import { ElAlert } from '../../alert/alert';
import { ElAvatar } from '../../avatar/avatar';
import { ElButton } from '../../button/button';
import { ElEmptyState } from '../../empty-state/empty-state';
import { ElField } from '../../field/field';
import { elIconTrash, elIconUserPlus } from '../../icon/icons';
import { ElInput } from '../../input/input';
import { ElSelect, ElSelectItem } from '../../select/select';
import { ElSkeleton } from '../../skeleton/skeleton';

/** Owners can do everything, admins manage members and billing, members use the app. */
export type ElTeamRole = 'owner' | 'admin' | 'member';

export interface ElTeamMember {
  id: string;
  name: string;
  email: string;
  role: ElTeamRole;
  /** Invited but not joined yet. */
  pending?: boolean;
}

export interface ElTeamInvite {
  email: string;
  role: Exclude<ElTeamRole, 'owner'>;
}

/** What your calls return: `ok`, or a message shown above the list. */
export type ElTeamResult = { ok: true } | { ok: false; message: string };

/** What `invite` returns: the new member as you stored it, or a message. */
export type ElTeamInviteResult = { ok: true; member?: ElTeamMember } | { ok: false; message: string };

const MEMBERS: readonly ElTeamMember[] = [
  { id: 'u1', name: 'Priya Raman', email: 'priya@northfield.co', role: 'owner' },
  { id: 'u2', name: 'Tomás Okafor', email: 'tomas@northfield.co', role: 'admin' },
  { id: 'u3', name: 'Lena Brandt', email: 'lena@northfield.co', role: 'member' },
  { id: 'u4', name: 'Dev Malhotra', email: 'dev@northfield.co', role: 'member', pending: true },
];

const ROLE_LABELS: Record<ElTeamRole, string> = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Member',
};

const wait = <T>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 500));

let nextId = 0;

/**
 * The team members page: who is in the workspace, their roles, an invite form
 * and a way to remove people, with a confirmation step in the row. Says so when
 * you are the only member, shows placeholders while the list loads, and a
 * message with Try again when it fails. It is a block: change the copy and the
 * layout in your own copy.
 */
@Component({
  selector: 'el-team-members-block',
  imports: [
    FormField,
    FormRoot,
    ElAlert,
    ElAvatar,
    ElButton,
    ElEmptyState,
    ElField,
    ElInput,
    ElSelect,
    ElSelectItem,
    ElSkeleton,
  ],
  templateUrl: './team-members.html',
  styleUrl: './team-members.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'el-team-members-block-host' },
})
export class ElTeamMembersBlock {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly id = `el-team-members-block-${nextId++}`;
  protected readonly trashIcon = elIconTrash;
  protected readonly inviteIcon = elIconUserPlus;
  protected readonly roleNames = ROLE_LABELS;

  readonly heading = input('Team members');
  /** Everyone in the workspace, including people invited who haven't joined. */
  readonly members = input<readonly ElTeamMember[]>(MEMBERS);
  /** The signed-in person. Their row says You and can't be changed or removed here. */
  readonly currentUserId = input('u1');
  /** Seats on the plan. The invite form stops when they are used; 0 means no limit. */
  readonly seats = input(10, { transform: numberAttribute });
  /** Placeholders instead of the list while it loads. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Why the list didn't load. Shows a message and Try again instead. */
  readonly error = input('');

  /** Sends the invitation. Replace the default, which only waits and succeeds. */
  readonly invite = input<(invite: ElTeamInvite) => Promise<ElTeamInviteResult>>(() =>
    wait({ ok: true }),
  );
  /** Saves a new role. Replace the default, which only waits and succeeds. */
  readonly changeRole = input<(member: ElTeamMember, role: ElTeamRole) => Promise<ElTeamResult>>(
    () => wait({ ok: true }),
  );
  /** Removes the person, or withdraws the invitation. Replace the default, which only waits and succeeds. */
  readonly removeMember = input<(member: ElTeamMember) => Promise<ElTeamResult>>(() =>
    wait({ ok: true }),
  );

  readonly invited = output<ElTeamMember>();
  readonly roleChanged = output<{ member: ElTeamMember; role: ElTeamRole }>();
  readonly removed = output<ElTeamMember>();
  /** Emits when Try again is pressed after `error`; load the list again. */
  readonly retry = output<void>();

  /** The list as shown: the input, plus what changed here since. */
  protected readonly list = linkedSignal(() => [...this.members()]);
  protected readonly others = computed(() =>
    this.list().filter((member) => member.id !== this.currentUserId()),
  );
  protected readonly seatsFull = computed(() => this.seats() > 0 && this.list().length >= this.seats());

  protected readonly failure = signal('');
  /** The last thing that worked, read out by screen readers. */
  protected readonly notice = signal('');
  /** The row asking "Remove …?". */
  protected readonly confirming = signal<string | null>(null);
  /** Rows waiting for a call to finish. */
  protected readonly busy = signal<ReadonlySet<string>>(new Set());

  private readonly roleSelects = viewChildren(ElSelect);
  private readonly emailField = viewChild(ElField);

  private readonly inviteModel = signal<ElTeamInvite>({ email: '', role: 'member' });

  protected readonly inviteForm = form(
    this.inviteModel,
    (path) => {
      required(path.email, { message: 'Enter an email.' });
      email(path.email, { message: 'Enter an email like name@company.com.' });
      validate(path.email, ({ value }) => {
        const address = value().trim().toLowerCase();
        return address && this.list().some((member) => member.email.toLowerCase() === address)
          ? { kind: 'member', message: 'This person is already on the team.' }
          : undefined;
      });
      disabled(path, () => this.inviteForm().submitting() || this.seatsFull());
    },
    {
      submission: {
        action: async (invite) => {
          this.failure.set('');
          this.notice.set('');
          const value = { ...invite().value(), email: invite().value().email.trim() };
          const result = await this.invite()(value);
          if (!result.ok) {
            this.failure.set(result.message);
            return undefined;
          }
          const member: ElTeamMember = result.member ?? {
            id: `invite-${value.email}`,
            name: value.email,
            email: value.email,
            role: value.role,
            pending: true,
          };
          this.list.update((list) => [...list, member]);
          invite().reset({ email: '', role: value.role });
          // The field remembers the form was sent; clear that too, or the empty
          // field would show "Enter an email." straight away.
          this.emailField()?.resetSubmitted();
          this.notice.set(`Invitation sent to ${value.email}.`);
          this.invited.emit(member);
          return undefined;
        },
      },
    },
  );

  protected isMe(member: ElTeamMember): boolean {
    return member.id === this.currentUserId();
  }

  protected isBusy(member: ElTeamMember): boolean {
    return this.busy().has(member.id);
  }

  /** The owner and you keep your roles here; the rest can be changed. */
  protected canEdit(member: ElTeamMember): boolean {
    return member.role !== 'owner' && !this.isMe(member);
  }

  protected roleLabel(member: ElTeamMember): string {
    return `Role for ${member.name}`;
  }

  protected initials(member: ElTeamMember): string {
    if (member.name === member.email) {
      return member.email.slice(0, 1).toUpperCase();
    }
    const words = member.name.split(/\s+/).filter(Boolean);
    return words
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase();
  }

  protected async setRole(member: ElTeamMember, role: string | string[] | null): Promise<void> {
    if (typeof role !== 'string' || role === member.role || !(role in ROLE_LABELS)) {
      return;
    }
    const next = role as ElTeamRole;
    const previous = member.role;
    this.failure.set('');
    this.notice.set('');
    // Shown at once; put back if the call fails.
    this.replace(member.id, { role: next });
    this.markBusy(member.id, true);
    const result = await this.changeRole()(member, next);
    this.markBusy(member.id, false);
    if (!result.ok) {
      this.replace(member.id, { role: previous });
      // The select already shows the new role; when the call fails quickly the binding
      // never sees the change, so set the select back directly.
      this.roleSelects()
        .find((select) => select.ariaLabel() === this.roleLabel(member))
        ?.value.set(previous);
      this.failure.set(result.message);
      return;
    }
    this.notice.set(`${member.name} is now ${ROLE_LABELS[next].toLowerCase()}.`);
    this.roleChanged.emit({ member: { ...member, role: next }, role: next });
  }

  protected askRemove(member: ElTeamMember): void {
    this.confirming.set(member.id);
    this.focusLater(`[data-cancel="${member.id}"]`);
  }

  protected cancelRemove(member: ElTeamMember): void {
    this.confirming.set(null);
    this.focusLater(`[data-remove="${member.id}"]`);
  }

  protected async confirmRemove(member: ElTeamMember): Promise<void> {
    this.failure.set('');
    this.notice.set('');
    this.markBusy(member.id, true);
    const result = await this.removeMember()(member);
    this.markBusy(member.id, false);
    this.confirming.set(null);
    if (!result.ok) {
      this.failure.set(result.message);
      this.focusLater(`[data-remove="${member.id}"]`);
      return;
    }
    this.list.update((list) => list.filter((item) => item.id !== member.id));
    this.notice.set(
      member.pending ? `Invitation to ${member.email} withdrawn.` : `${member.name} was removed.`,
    );
    // The row is gone, so focus goes to the list's heading.
    this.focusLater(`#${this.id}-list`);
    this.removed.emit(member);
  }

  private replace(id: string, patch: Partial<ElTeamMember>): void {
    this.list.update((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  private markBusy(id: string, on: boolean): void {
    this.busy.update((set) => {
      const next = new Set(set);
      if (on) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  }

  private focusLater(selector: string): void {
    afterNextRender(
      () => {
        const target = this.host.nativeElement.querySelector<HTMLElement>(selector);
        (target?.querySelector<HTMLElement>('button') ?? target)?.focus();
      },
      { injector: this.injector },
    );
  }
}
