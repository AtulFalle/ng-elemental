import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';
import { ElAvatar } from '../avatar/avatar';
import { ElButton } from '../button/button';
import { ElCard } from '../card/card';
import { ElKeyValue } from './key-value';
import { ElKeyValueItem } from './key-value-item';

/**
 * Recipe: a profile card and team list composed from existing components.
 * Mirrors the examples on /docs/components/user-profile.
 */
const meta: Meta = {
  title: 'Recipes/User Profile',
};

export default meta;
type Story = StoryObj;

const imports = [ElAvatar, ElButton, ElCard, ElKeyValue, ElKeyValueItem];

export const ProfileCard: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<article aria-labelledby="profile-mara" style="max-width: 26rem">
      <el-card>
        <div elCardHeader style="display:flex;align-items:center;gap:0.75rem">
          <el-avatar size="lg" initials="MO" alt="" />
          <div>
            <h3 id="profile-mara" style="margin:0;font-size:1rem">Mara Okafor</h3>
            <p style="margin:0;font-size:0.875rem">Engineering manager · Platform</p>
          </div>
        </div>
        <div elCardContent>
          <el-key-value ariaLabel="Contact details" keyWidth="7rem" size="sm">
            <el-key-value-item label="Email" copyable>mara.okafor&#64;northwind.io</el-key-value-item>
            <el-key-value-item label="Location">Leeds, UK</el-key-value-item>
            <el-key-value-item label="Employee ID" copyable mono>EMP-20419</el-key-value-item>
          </el-key-value>
        </div>
        <div elCardFooter>
          <el-button size="sm" variant="secondary">View full profile</el-button>
          <el-button size="sm">Message</el-button>
        </div>
      </el-card>
    </article>`,
  }),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('article', { name: 'Mara Okafor' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: 'Copy Email' }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('button', { name: 'Copy Employee ID' }),
    ).toBeInTheDocument();
    await expect(canvas.getByText('Leeds, UK')).toBeVisible();
  },
};

export const TeamList: Story = {
  render: () => ({
    props: {
      team: [
        { name: 'Mara Okafor', initials: 'MO', role: 'Engineering manager' },
        { name: 'Tomás Ibarra', initials: 'TI', role: 'Staff engineer' },
        { name: 'Priya Raman', initials: 'PR', role: 'Product designer' },
      ],
    },
    moduleMetadata: { imports },
    template: `<ul aria-label="Platform team" style="list-style:none;margin:0;padding:0;max-width:32rem">
      @for (member of team; track member.name) {
        <li style="display:flex;align-items:center;gap:0.75rem;padding-block:0.75rem">
          <el-avatar size="sm" [initials]="member.initials" alt="" />
          <span style="flex:1">{{ member.name }}</span>
          <el-key-value layout="stacked" size="sm">
            <el-key-value-item label="Role">{{ member.role }}</el-key-value-item>
          </el-key-value>
        </li>
      }
    </ul>`,
  }),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Platform team' });
    await expect(list.querySelectorAll(':scope > li')).toHaveLength(3);
    await expect(canvas.getByText('Tomás Ibarra')).toBeVisible();
  },
};
