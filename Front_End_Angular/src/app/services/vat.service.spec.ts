import { TestBed } from '@angular/core/testing';

import { VatService } from './vat.service';
import { testProviders } from '../testing/test-providers';

describe('VatService', () => {
  let service: VatService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [testProviders]
    });
    service = TestBed.inject(VatService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should use the Italian VAT by default', () => {
    expect(service.vat()).toBeCloseTo(0.22);
  });
});
