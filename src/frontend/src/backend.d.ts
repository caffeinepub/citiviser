import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Location {
    _type: string;
    country: string;
    city: string;
    coordinates?: {
        lat: number;
        long: number;
    };
}
export interface PropertyView {
    id: string;
    _type: string;
    status: VerificationStatus;
    owner: Principal;
    name: string;
    createdAt: Time;
    description: string;
    updatedAt: Time;
    price: Price;
    location: Location;
    images: Array<string>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface BookingStatus {
    status: string;
    timestamp: Time;
    comments: string;
}
export interface BookingView {
    id: string;
    customerName: string;
    startTime: Time;
    status: Array<BookingStatus>;
    endTime: Time;
    createdAt: Time;
    propertyId: string;
    updatedAt: Time;
    bookingType: string;
    property?: PropertyView;
    customerId: Principal;
    amount: Price;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Price {
    currency: string;
    amount: bigint;
}
export interface VerificationStatus {
    status: string;
    timestamp: Time;
    comments: string;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addFavorite(propertyId: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignMyUserRole(role: UserRole): Promise<void>;
    assignUserRole(target: Principal, role: UserRole): Promise<void>;
    createBooking(propertyId: string, customerName: string, amount: Price, bookingType: string, startTime: Time, endTime: Time): Promise<string>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createProperty(name: string, _type: string, description: string, price: Price, location: Location, images: Array<string>): Promise<string>;
    deleteProperty(id: string): Promise<void>;
    getBookingById(id: string): Promise<BookingView>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFilteredProperties(search: string, priceMin: bigint, priceMax: bigint, _type: string, verifiedOnly: boolean): Promise<Array<PropertyView>>;
    getPropertyById(id: string): Promise<PropertyView>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    listBookingsByPartner(): Promise<Array<BookingView>>;
    listBookingsByProperty(propertyId: string): Promise<Array<BookingView>>;
    listFavorites(): Promise<Array<PropertyView>>;
    listMyBookings(): Promise<Array<BookingView>>;
    listMyProperties(): Promise<Array<PropertyView>>;
    listPropertiesPublic(location: string, _type: string): Promise<Array<PropertyView>>;
    removeFavorite(propertyId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateProperty(id: string, name: string, price: Price, description: string, location: Location, images: Array<string>): Promise<void>;
}
