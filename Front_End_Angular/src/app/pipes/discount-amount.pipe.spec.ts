import { CurrencyPipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { DiscountAmountPipe } from './discount-amount.pipe';

describe('DiscountAmountPipe', () => {
  let pipe: DiscountAmountPipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CurrencyPipe, DiscountAmountPipe]
    });
    pipe = TestBed.inject(DiscountAmountPipe);
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should format a discount amount', () => {
    expect(pipe.transform(10)).toContain('-');
  });

  it('should return an empty string for zero', () => {
    expect(pipe.transform(0)).toBe('');
  });
});
