import { calcCartItem, getDiscountPercent, getDiscountedPrice, getTransportFee, getVatPrice } from './cart-utils';
import { CartItem } from './entities';

const item: CartItem = {
  id: '1',
  quantity: 2,
  product: {
    id: 'p1',
    name: 'Test',
    description: '',
    netPrice: 100,
    weight: 1000,
    discount: 0.1
  }
};

describe('cart-utils', () => {
  it('should read the discount both as fraction and percentage', () => {
    expect(getDiscountPercent(0.14)).toBeCloseTo(14);
    expect(getDiscountPercent(14)).toBeCloseTo(14);
    expect(getDiscountPercent(0)).toBe(0);
  });

  it('should apply the discount', () => {
    expect(getDiscountedPrice(100, 0.1)).toBeCloseTo(90);
    expect(getDiscountedPrice(100, 10)).toBeCloseTo(90);
  });

  it('should calculate a cart item', () => {
    const result = calcCartItem(item, 0.22);

    expect(result.totalNetPrice).toBeCloseTo(180);
    expect(result.totalPrice).toBeCloseTo(219.6);
    expect(result.totalWeight).toBe(2000);
    expect(result.discountAmount).toBeCloseTo(21.96);
  });

  it('should calculate transport fees by weight', () => {
    expect(getTransportFee(1000)).toBe(0);
    expect(getTransportFee(3000)).toBe(7);
    expect(getTransportFee(6000)).toBe(15);
    expect(getTransportFee(11000)).toBe(20);
  });

  it('should add VAT', () => {
    expect(getVatPrice(100, 0.22)).toBeCloseTo(122);
  });
});
