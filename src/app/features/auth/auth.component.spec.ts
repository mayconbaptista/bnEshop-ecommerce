import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthComponent } from './auth.component';
import { appTestProviders } from '../../core/testing/test-providers';

describe('AuthComponent', () => {
  let fixture: ComponentFixture<AuthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthComponent],
      providers: appTestProviders(),
    }).compileComponents();

    fixture = TestBed.createComponent(AuthComponent);
    fixture.detectChanges();
  });

  it('mostra as duas abas', () => {
    const tabs = fixture.nativeElement.querySelectorAll('nav a');
    expect(tabs.length).toBe(2);
    expect(tabs[0].textContent).toContain('Entrar');
    expect(tabs[1].textContent).toContain('Cadastre-se');
  });
});
