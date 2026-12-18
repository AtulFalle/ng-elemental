import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'elInitials', pure: true })
export class ElInitialsPipe implements PipeTransform {
  transform(name: string | null | undefined): string {
    const parts = (name ?? '').trim().split(/\s+/);
    const first = Array.from(parts[0] ?? '')[0] ?? '';
    const last = parts.length > 1 ? Array.from(parts[parts.length - 1] ?? '')[0] : '';
    return (first + last).toUpperCase();
  }
}
