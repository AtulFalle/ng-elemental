import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ElAttachment } from '../attachment/attachment';
import { ElAttachmentAction } from '../attachment/attachment-action';
import { ElAttachmentActions } from '../attachment/attachment-actions';
import { ElAttachmentContent } from '../attachment/attachment-content';
import { ElAttachmentDescription } from '../attachment/attachment-description';
import { ElAttachmentMedia } from '../attachment/attachment-media';
import { ElAttachmentTitle } from '../attachment/attachment-title';
import { ElButton } from '../button/button';
import { ElFormError } from '../form-error/form-error';
import { ElIcon, type ElIconData, type ElIconSize } from '../icon/icon';
import { elIconCloudUpload } from '../icon/icons';
import {
  defaultFileIcon,
  fileExtensionLabel,
  filterIncomingFiles,
  formatFileSize,
  isImageFile,
} from './file-upload-utils';

export type ElFileUploadSize = 'sm' | 'md' | 'lg';

/**
 * A validation error as Angular signal forms pass it to a control: a `kind` such as
 * `required`, and an optional `message`.
 */
export interface ElFileUploadError {
  readonly kind: string;
  readonly message?: string;
}

interface ElFileUploadItem {
  readonly file: File;
  readonly key: string;
  readonly previewUrl: string | null;
  readonly icon: ElIconData;
  readonly description: string;
}

@Component({
  selector: 'el-file-upload',
  imports: [
    ElAttachment,
    ElAttachmentAction,
    ElAttachmentActions,
    ElAttachmentContent,
    ElAttachmentDescription,
    ElAttachmentMedia,
    ElAttachmentTitle,
    ElButton,
    ElFormError,
    ElIcon,
  ],
  templateUrl: './file-upload.html',
  styleUrl: './file-upload.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'el-file-upload-host',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class ElFileUpload {
  protected readonly cloudUploadIcon = elIconCloudUpload;

  private static nextId = 0;

  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly previewUrls = new Map<File, string>();
  private dragDepth = 0;

  /**
   * The selected files. Two-way with `[(value)]`, and the value Angular forms read and
   * write: the component is a signal forms `FormValueControl<File[]>`, so `[formField]`,
   * `formControlName`, `[formControl]` and `ngModel` bind to it without a
   * `ControlValueAccessor`.
   */
  readonly value = model<File[]>([]);
  /**
   * The same list as `value`, kept for existing `[(files)]` bindings.
   * @deprecated Bind `value` instead.
   */
  readonly files = model<File[]>([]);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly accept = input('');
  readonly maxFiles = input<number | null>(null);
  readonly maxSize = input<number | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the error state now, whatever the form says. */
  readonly error = input(false, { transform: booleanAttribute });
  /** Set by Angular forms. The error state shows once the control is also `touched`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: focus has left the control at least once. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Set by Angular forms: the value was changed by the user. */
  readonly dirty = input(false, { transform: booleanAttribute });
  /** Set by Angular signal forms; read them with `errors()` to show messages. */
  readonly errors = input<readonly ElFileUploadError[]>([]);
  /** At least one file has to be picked. Sets native `required` while the list is empty. */
  readonly required = input(false, { transform: booleanAttribute });
  /** Shows the files without the drop zone and the remove buttons. */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly size = input<ElFileUploadSize>('md');
  readonly browseLabel = input('Browse files');
  readonly dropTitle = input('Drop files here');

  /** Fires when focus leaves the control, so forms mark it touched. */
  readonly touch = output<void>();

  private readonly fileInput =
    viewChild<ElementRef<HTMLInputElement>>('fileInput');

  /** `error`, or an invalid value the user has already left. */
  /** The list, also when a form writes `null` (a reactive control reset without a default). */
  protected readonly currentFiles = computed(() => this.value() ?? []);

  readonly showError = computed(
    () => this.error() || (this.invalid() && this.touched()),
  );

  protected readonly fileInputId = `el-file-upload-input-${ElFileUpload.nextId++}`;
  protected readonly dropzoneTitleId = `el-file-upload-title-${ElFileUpload.nextId++}`;

  protected readonly dragActive = signal(false);
  protected readonly dragReject = signal(false);
  protected readonly validationError = signal<string | null>(null);

  protected readonly rootClass = computed(() => ({
    'el-file-upload': true,
    [`el-file-upload--${this.size()}`]: true,
    'el-file-upload--disabled': this.disabled(),
    'el-file-upload--readonly': this.readonly(),
    'el-file-upload--active': this.dragActive() && !this.dragReject(),
    'el-file-upload--reject': this.dragReject(),
  }));

  protected readonly dropzoneClass = computed(() => ({
    'el-file-upload__dropzone': true,
    'el-file-upload__dropzone--active': this.dragActive() && !this.dragReject(),
    'el-file-upload__dropzone--reject': this.dragReject(),
    'el-file-upload__dropzone--disabled': this.disabled(),
    'el-file-upload__dropzone--error': this.showError() && !this.dragActive(),
  }));

  protected readonly iconSize = computed((): ElIconSize => {
    const size = this.size();
    return size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md';
  });

  protected readonly items = computed((): ElFileUploadItem[] =>
    this.currentFiles().map((file, index) => ({
      file,
      key: `${file.name}-${file.size}-${file.lastModified}-${index}`,
      previewUrl: this.previewUrls.get(file) ?? null,
      icon: defaultFileIcon(file),
      description: `${fileExtensionLabel(file.name)} · ${formatFileSize(file.size)}`,
    })),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.revokeAllPreviews());

    // `[files]` bindings from before `value` existed still set the list. Only a new list
    // counts, so the default does not overwrite a value a form has already written.
    let previousFiles = this.files();
    effect(() => {
      const files = this.files();
      if (files === previousFiles) {
        return;
      }
      previousFiles = files;
      untracked(() => {
        if (files !== this.value()) {
          this.value.set(files);
        }
      });
    });
  }

  /** Focuses the browse button. Signal forms call this to focus the first invalid control. */
  focus(options?: FocusOptions): void {
    this.host.nativeElement
      .querySelector<HTMLElement>('.el-file-upload__browse button')
      ?.focus(options);
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.nativeElement.contains(next)) {
      this.touch.emit();
    }
  }

  protected openFilePicker(event?: Event): void {
    event?.stopPropagation();
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.fileInput()?.nativeElement.click();
  }

  protected onFileInputChange(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const list = inputEl.files;
    if (list?.length) {
      this.commitFiles(Array.from(list));
    }
    inputEl.value = '';
  }

  protected onDragEnter(event: DragEvent): void {
    event.preventDefault();
    if (this.disabled()) {
      return;
    }
    this.dragDepth += 1;
    this.dragActive.set(true);
    this.dragReject.set(this.isDragRejected(event));
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (this.disabled()) {
      return;
    }
    this.dragActive.set(true);
    this.dragReject.set(this.isDragRejected(event));
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = this.dragReject() ? 'none' : 'copy';
    }
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (this.dragDepth === 0) {
      this.dragActive.set(false);
      this.dragReject.set(false);
    }
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth = 0;
    this.dragActive.set(false);
    this.dragReject.set(false);
    if (this.disabled() || this.readonly()) {
      return;
    }
    const list = event.dataTransfer?.files;
    if (list?.length) {
      this.commitFiles(Array.from(list));
    }
  }

  protected removeFile(file: File): void {
    if (this.readonly()) {
      return;
    }
    this.revokePreview(file);
    this.setFiles(this.currentFiles().filter((item) => item !== file));
    this.validationError.set(null);
    if (!this.currentFiles().length) {
      // The removed item's button is gone; keep focus inside the control.
      this.focus();
    }
  }

  private commitFiles(incoming: File[]): void {
    const result = filterIncomingFiles({
      incoming,
      current: this.currentFiles(),
      multiple: this.multiple(),
      accept: this.accept(),
      maxFiles: this.maxFiles(),
      maxSize: this.maxSize(),
    });

    this.validationError.set(result.error);

    if (result.accepted.length === 0) {
      return;
    }

    for (const file of result.accepted) {
      if (isImageFile(file)) {
        this.ensurePreviewUrl(file);
      }
    }

    if (!this.multiple()) {
      for (const existing of this.currentFiles()) {
        if (!result.accepted.includes(existing)) {
          this.revokePreview(existing);
        }
      }
      this.setFiles(result.accepted);
      return;
    }

    this.setFiles([...this.currentFiles(), ...result.accepted]);
  }

  private setFiles(next: File[]): void {
    this.value.set(next);
    this.files.set(next);
  }

  private isDragRejected(event: DragEvent): boolean {
    const accept = this.accept().trim();
    if (!accept) {
      return false;
    }
    const items = event.dataTransfer?.items;
    if (!items?.length) {
      return false;
    }
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (!item || item.kind !== 'file') {
        continue;
      }
      const type = item.type;
      if (!type) {
        continue;
      }
      const tokens = accept.split(',').map((part) => part.trim().toLowerCase());
      const matched = tokens.some((token) => {
        if (!token || token.startsWith('.')) {
          return true;
        }
        if (token.endsWith('/*')) {
          return type.startsWith(token.slice(0, -1));
        }
        return type === token;
      });
      if (!matched) {
        return true;
      }
    }
    return false;
  }

  private ensurePreviewUrl(file: File): string {
    const existing = this.previewUrls.get(file);
    if (existing) {
      return existing;
    }
    const url = URL.createObjectURL(file);
    this.previewUrls.set(file, url);
    return url;
  }

  private revokePreview(file: File): void {
    const url = this.previewUrls.get(file);
    if (url) {
      URL.revokeObjectURL(url);
      this.previewUrls.delete(file);
    }
  }

  private revokeAllPreviews(): void {
    for (const url of this.previewUrls.values()) {
      URL.revokeObjectURL(url);
    }
    this.previewUrls.clear();
  }
}
