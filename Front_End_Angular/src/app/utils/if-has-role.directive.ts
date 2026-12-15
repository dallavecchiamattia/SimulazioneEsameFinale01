import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../services/auth.service';

// Come IfAuthenticatedDirective, ma controlla il ruolo: *ifHasRole="'admin'"
// *ifHasRole="'admin'; else ..." supporta ifHasRoleElse come la direttiva esistente.
@Directive({
  selector: '[ifHasRole]'
})
export class IfHasRoleDirective {
  private authSrv = inject(AuthService);
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);

  expectedRole = input.required<string>({ alias: 'ifHasRole' });
  elseTemplate = input<TemplateRef<unknown> | null>(null, { alias: 'ifHasRoleElse' });

  private currentTemplate: TemplateRef<unknown> | null = null;

  constructor() {
    effect(() => {
      const matches = this.authSrv.hasRole(this.expectedRole());
      this.updateView(matches ? this.templateRef : this.elseTemplate());
    });
  }

  private updateView(template: TemplateRef<unknown> | null) {
    if (template === this.currentTemplate) return;

    this.viewContainer.clear();
    this.currentTemplate = template;

    if (template) {
      this.viewContainer.createEmbeddedView(template);
    }
  }
}
