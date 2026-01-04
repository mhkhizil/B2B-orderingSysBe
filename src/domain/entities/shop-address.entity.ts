export class ShopAddressEntity {
  id: string;
  shopId: string;
  label: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<ShopAddressEntity>) {
    Object.assign(this, partial);
  }

  get fullAddress(): string {
    return `${this.street}, ${this.city}, ${this.state} ${this.postalCode}, ${this.country}`;
  }
}
