import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Register } from './register';

/** בדיקות לוולידציות של טופס ההרשמה (לפי דף הדרישות). */
describe('Register form', () => {
  function createForm() {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
    const component = TestBed.createComponent(Register).componentInstance as unknown as {
      form: import('@angular/forms').FormGroup;
    };
    return component.form;
  }

  function fill(form: ReturnType<typeof createForm>, username: string, password: string, verify = password) {
    form.setValue({ username, password, verifyPassword: verify });
  }

  it('מקבל פרטים תקינים', () => {
    const form = createForm();
    fill(form, 'yael_03', 'abcd1234');
    expect(form.valid).toBe(true);
  });

  it('דוחה שם משתמש קצר, ארוך, עם רווח או עם עברית', () => {
    const form = createForm();
    for (const bad of ['ab', 'a'.repeat(21), 'yael cohen', 'יעל']) {
      fill(form, bad, 'abcd1234');
      expect(form.controls['username'].valid, bad).toBe(false);
    }
  });

  it('דוחה סיסמה בלי ספרה, בלי אות באנגלית, או קצרה מ-8 תווים', () => {
    const form = createForm();
    for (const bad of ['abcdefgh', '12345678', 'ab12']) {
      fill(form, 'yael', bad);
      expect(form.controls['password'].valid, bad).toBe(false);
    }
  });

  it('דוחה כשאימות הסיסמה שונה מהסיסמה', () => {
    const form = createForm();
    fill(form, 'yael', 'abcd1234', 'abcd12345');
    expect(form.hasError('mismatch')).toBe(true);
    expect(form.valid).toBe(false);
  });
});
