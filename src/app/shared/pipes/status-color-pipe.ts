import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'statusColor',
  standalone: true
})
export class StatusColorPipe implements PipeTransform {

  transform(status: string): string {
    const map: Record<string, string> = {
      'Applied':              '#1565C0',  // blue
      'Interview Scheduled':  '#E65100',  // orange
      'Offer Received':       '#2E7D32',  // green
      'Rejected':             '#C62828',  // red
      'Withdrawn':            '#6D4C41',  // brown
    };
    return map[status] || '#666';
  }
}
