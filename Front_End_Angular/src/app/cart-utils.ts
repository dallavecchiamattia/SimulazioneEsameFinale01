import { CartItem } from "./entities";

export function getVat(countryCode: string): number {
    if (countryCode === 'IT') {
        return 0.22;
    }
    return 0;
}

// I dati di prova (seed.ts / gen-data.ts) salvano lo sconto come frazione 0..1
// (es. 0.14 = 14%). Supportiamo anche valori già espressi in percentuale 0..100.
export function getDiscountPercent(discount: number): number {
    if (!Number.isFinite(discount) || discount <= 0) {
        return 0;
    }

    return discount <= 1 ? discount * 100 : discount;
}

export function getDiscountedPrice(price: number, discount: number) {
    return price * (1 - getDiscountPercent(discount)/100);
}

export function getVatPrice(price: number, vat: number) {
    return price * (1 + vat);
}

export function printPrice(num: number) {
    return `${num.toFixed(2)}€`;
}


export function calcCartItem(item: CartItem, vat: number) {
    let price = item.product.netPrice * item.quantity;
    const totalNetPrice = getDiscountedPrice(price, item.product.discount);
    const totalPrice = getVatPrice (totalNetPrice, vat);

    return {
        ...item,
        totalWeight: item.product.weight * item.quantity,
        totalPrice,
        totalNetPrice,
        discountAmount: totalPrice * getDiscountPercent(item.product.discount)/100
    }
}

export function getTransportFee(weight: number) {
    let transportFee = 0;

    if (weight > 2000) {
        transportFee = 7;
    }
    if(weight > 5000) {
        transportFee = 15;
    }
    if (weight > 10000) {
        transportFee = 20;
    }
    return transportFee;
}
