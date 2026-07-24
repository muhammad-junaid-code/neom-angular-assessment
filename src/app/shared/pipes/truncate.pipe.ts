import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
  standalone: true,
  pure: true,
})
export class TruncatePipe implements PipeTransform {
  transform(value: string, maxLength = 80): string {
    if (value.length <= maxLength) {
      return value;
    }
    const sliced = value.slice(0, maxLength);
    const lastSpaceIndex = sliced.lastIndexOf(' ');
    const atWordBoundary = lastSpaceIndex > 0 ? sliced.slice(0, lastSpaceIndex) : sliced;
    return `${atWordBoundary.trimEnd()}…`;
  }
}
