
import {
  Directive,
  ElementRef,
  HostListener,
  Input
} from '@angular/core';

@Directive({
  selector: '[appKeyboardShortcut]',
  standalone: true
})
export class KeyboardShortcutDirective {

  @Input('appKeyboardShortcut')
  shortcut = '';

  constructor(
    private elementRef: ElementRef<HTMLElement>
  ) {}

  @HostListener('window:keydown', ['$event'])
  handleKeydown(event: KeyboardEvent): void {

    const target = event.target as HTMLElement;

    // Ignore keyboard shortcuts while typing in another field
    if (
      target.isContentEditable ||
      ['INPUT', 'TEXTAREA'].includes(target.tagName)
    ) {
      return;
    }

    // Enter moves to the next field
    if (event.key === 'Enter') {

      const currentElement = target;

      if (
        currentElement instanceof HTMLInputElement ||
        currentElement instanceof HTMLSelectElement
      ) {

        event.preventDefault();

        const fields = Array.from(
          document.querySelectorAll<HTMLElement>(
            'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])'
          )
        ).filter(el => el.offsetParent !== null);

        const currentIndex = fields.indexOf(currentElement);

        if (currentIndex >= 0 && currentIndex < fields.length - 1) {
          fields[currentIndex + 1].focus();
        }

      }

      return;
    }

    // Ignore modifier combinations
    if (event.ctrlKey || event.altKey || event.metaKey) {
      return;
    }

    // Handle configured shortcut
    if (
      this.shortcut &&
      event.key.toLowerCase() === this.shortcut.toLowerCase()
    ) {

      event.preventDefault();

      this.elementRef.nativeElement.focus();

    }

  }

}
