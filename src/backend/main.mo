import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import List "mo:core/List";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import Stripe "stripe/stripe";
import MixinAuthorization "authorization/MixinAuthorization";
import OutCall "http-outcalls/outcall";

actor {
  // Initialize Access Control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  type Price = {
    currency : Text;
    amount : Nat;
  };

  type Location = {
    _type : Text;
    city : Text;
    country : Text;
    coordinates : ?{
      lat : Float;
      long : Float;
    };
  };

  type VerificationStatus = {
    status : Text;
    timestamp : Time.Time;
    comments : Text;
  };

  type BookingStatus = {
    status : Text;
    timestamp : Time.Time;
    comments : Text;
  };

  public type BookingView = {
    id : Text;
    propertyId : Text;
    property : ?PropertyView;
    customerId : Principal;
    customerName : Text;
    amount : Price;
    bookingType : Text;
    startTime : Time.Time;
    endTime : Time.Time;
    status : [BookingStatus];
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  module Booking {
    public type T = {
      id : Text;
      propertyId : Text; // Linking to propertyId
      customerId : Principal;
      var customerName : Text; // New field for customer name
      var amount : Price;
      var bookingType : Text;
      var startTime : Time.Time;
      var endTime : Time.Time;
      var status : List.List<BookingStatus>; // Stable list for persistent records
      createdAt : Time.Time;
      var updatedAt : Time.Time;
    };

    public func compare(booking1 : T, booking2 : T) : Order.Order {
      Text.compare(booking1.id, booking2.id);
    };
  };

  type PropertyView = {
    id : Text;
    owner : Principal;
    name : Text;
    _type : Text;
    description : Text;
    price : Price;
    location : Location;
    images : [Text];
    status : VerificationStatus;
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  module Property {
    public type T = {
      id : Text;
      owner : Principal;
      var name : Text;
      var _type : Text;
      var description : Text;
      var price : Price;
      var location : Location;
      var images : [Text];
      var status : VerificationStatus;
      createdAt : Time.Time;
      updatedAt : Time.Time;
    };

    public func compare(prop1 : T, prop2 : T) : Order.Order {
      Text.compare(prop1.id, prop2.id);
    };
  };

  // Payment record type
  type Payment = {
    id : Text;
    bookingId : Text;
    amount : Nat; // Amount in cents
    currency : Text;
    status : Text; // "pending", "completed"
    createdAt : Time.Time;
  };

  type Favorites = Map.Map<Text, Bool>;
  type PropertyId = Text;

  let properties = Map.empty<Text, Property.T>();
  let bookings = Map.empty<Text, Booking.T>();
  let payments = Map.empty<Text, Payment>();
  let customerFavorites = Map.empty<Principal, Favorites>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var stripeConfiguration : ?Stripe.StripeConfiguration = null;

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfiguration) {
      case (null) { Runtime.trap("Stripe needs to be configured first") };
      case (?config) { config };
    };
  };

  func generateId() : Text {
    Time.now().toText();
  };

  func toBookingView(booking : Booking.T) : BookingView {
    let property = switch (properties.get(booking.propertyId)) {
      case (null) { null };
      case (?property) { ?toPropertyView(property) };
    };

    return {
      id = booking.id;
      propertyId = booking.propertyId;
      property;
      customerId = booking.customerId;
      customerName = booking.customerName;
      amount = booking.amount;
      bookingType = booking.bookingType;
      startTime = booking.startTime;
      endTime = booking.endTime;
      status = booking.status.toArray();
      createdAt = booking.createdAt;
      updatedAt = booking.updatedAt;
    };
  };

  func toPropertyView(property : Property.T) : PropertyView {
    {
      id = property.id;
      owner = property.owner;
      name = property.name;
      _type = property._type;
      description = property.description;
      price = property.price;
      location = property.location;
      images = property.images;
      status = property.status;
      createdAt = property.createdAt;
      updatedAt = property.updatedAt;
    };
  };

  //--------------------------------------- User Profile Management
  //---------------------------------------

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  //--------------------------------------- Role Self-Assignment
  //---------------------------------------

  public shared ({ caller }) func assignMyUserRole(role : AccessControl.UserRole) : async () {
    // Allow non-admin authenticated users to assign their own role (customer/partner only)
    switch (role) {
      case (#admin) {
        Runtime.trap("Forbidden: Only an admin can assign the admin role. Use the admin-only function to assign roles to others.");
      };
      case (#user) { AccessControl.assignRole(accessControlState, caller, caller, #user) };
      case (#guest) { AccessControl.assignRole(accessControlState, caller, caller, #guest) };
    };
  };

  // Admin-only multi-user role assignment (no need to change, just keep as is)
  public shared ({ caller }) func assignUserRole(target : Principal, role : AccessControl.UserRole) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can assign roles to others");
    };
    AccessControl.assignRole(accessControlState, caller, target, role);
  };

  //--------------------------------------- Property Management
  //---------------------------------------

  public shared ({ caller }) func createProperty(name : Text, _type : Text, description : Text, price : Price, location : Location, images : [Text]) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only partners can create properties");
    };

    let id = generateId();
    let property : Property.T = {
      id;
      owner = caller;
      var name;
      var _type;
      var description;
      var images = images.sliceToArray(0, if (images.size() > 5) { 5 } else { images.size() });
      var price;
      var location;
      var status = {
        status = "pending";
        timestamp = Time.now();
        comments = "Under review";
      };
      createdAt = Time.now();
      updatedAt = Time.now();
    };

    properties.add(id, property);
    id;
  };

  public shared ({ caller }) func updateProperty(id : Text, name : Text, price : Price, description : Text, location : Location, images : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only partners can update properties");
    };

    switch (properties.get(id)) {
      case (?property) {
        if (property.owner != caller) {
          Runtime.trap("Unauthorized: Can only update your own properties");
        };

        property.name := name;
        property.price := price;
        property.description := description;
        property.location := location;
        property.images := images.sliceToArray(0, if (images.size() > 5) { 5 } else { images.size() });
      };
      case (null) { Runtime.trap("Property not found") };
    };
  };

  public shared ({ caller }) func deleteProperty(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only partners can delete properties");
    };

    switch (properties.get(id)) {
      case (null) { Runtime.trap("Property not found") };
      case (?property) {
        if (property.owner != caller) {
          Runtime.trap("Unauthorized: Can only delete your own properties");
        };
        properties.remove(id);
      };
    };
  };

  public query ({ caller }) func getPropertyById(id : Text) : async PropertyView {
    switch (properties.get(id)) {
      case (null) { Runtime.trap("Property not found") };
      case (?property) { toPropertyView(property) };
    };
  };

  public query ({ caller }) func listMyProperties() : async [PropertyView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only partners can list their properties");
    };

    properties.values().toArray().filter(func(property) { property.owner == caller }).map(toPropertyView);
  };

  public query ({ caller }) func listPropertiesPublic(location : Text, _type : Text) : async [PropertyView] {
    properties.values().toArray().filter(func(property) { property.location.city == location and property._type == _type }).map(toPropertyView);
  };

  public query func getFilteredProperties(search : Text, priceMin : Nat, priceMax : Nat, _type : Text, verifiedOnly : Bool) : async [PropertyView] {
    properties.values().toArray().filter(
      func(property) {
        property.price.amount >= priceMin and property.price.amount <= priceMax and property._type == _type and (
          not verifiedOnly or property.status.status == "verified"
        ) and (
          property.name.contains(#text search) or property.description.contains(#text search)
        );
      }
    ).map(toPropertyView);
  };

  //--------------------------------------- Booking CRUD
  //---------------------------------------

  public shared ({ caller }) func createBooking(propertyId : Text, customerName : Text, amount : Price, bookingType : Text, startTime : Time.Time, endTime : Time.Time) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only customers can create bookings");
    };

    let id = generateId();
    let initialStatus = {
      status = "pending";
      timestamp = Time.now();
      comments = "Awaiting confirmation";
    };

    let booking : Booking.T = {
      id;
      propertyId;
      customerId = caller;
      var customerName;
      var amount;
      var bookingType;
      var startTime;
      var endTime;
      var status = List.fromArray<BookingStatus>([initialStatus]);
      createdAt = Time.now();
      var updatedAt = Time.now();
    };

    bookings.add(id, booking);
    id;
  };

  public query ({ caller }) func getBookingById(id : Text) : async BookingView {
    switch (bookings.get(id)) {
      case (null) { Runtime.trap("Booking not found") };
      case (?booking) {
        if (booking.customerId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own bookings");
        };
        toBookingView(booking);
      };
    };
  };

  public query ({ caller }) func listMyBookings() : async [BookingView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only customers can list their bookings");
    };

    bookings.values().toArray().filter(
      func(booking) { booking.customerId == caller }
    ).map(toBookingView);
  };

  //---------------------------------- FAVORITES/WISHLIST
  //----------------------------------

  public shared ({ caller }) func addFavorite(propertyId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only customers can add favorites");
    };

    switch (properties.get(propertyId)) {
      case (null) { Runtime.trap("Property not found") };
      case (_) {
        let favorites : Favorites = switch (customerFavorites.get(caller)) {
          case (null) {
            let newFavorites = Map.empty<PropertyId, Bool>();
            newFavorites;
          };
          case (?existingFavorites) { existingFavorites };
        };

        favorites.add(propertyId, true);
        customerFavorites.add(caller, favorites);
      };
    };
  };

  public shared ({ caller }) func removeFavorite(propertyId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only customers can remove favorites");
    };

    switch (customerFavorites.get(caller)) {
      case (null) {};
      case (?favorites) {
        favorites.remove(propertyId);
        customerFavorites.add(caller, favorites);
      };
    };
  };

  public query ({ caller }) func listFavorites() : async [PropertyView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list favorites");
    };

    switch (customerFavorites.get(caller)) {
      case (null) { [] };
      case (?favorites) {
        favorites.keys().toArray().filter(
          func(propertyId) {
            switch (properties.get(propertyId)) {
              case (null) { false };
              case (_) { true };
            };
          }
        ).map(
          func(propertyId) {
            switch (properties.get(propertyId)) {
              case (null) { Runtime.trap("Property not found") };
              case (?property) { toPropertyView(property) };
            };
          }
        );
      };
    };
  };

  //--------------------------------------- Stripe Integration
  //---------------------------------------

  public query func isStripeConfigured() : async Bool {
    stripeConfiguration != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    stripeConfiguration := ?config;
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  //--------------------------------------- Partner Booking Management
  //---------------------------------------
  public query ({ caller }) func listBookingsByProperty(propertyId : Text) : async [BookingView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only partners can access property bookings");
    };

    switch (properties.get(propertyId)) {
      case (null) { Runtime.trap("Property not found") };
      case (?property) {
        if (property.owner != caller) {
          Runtime.trap("Unauthorized: Can only access your own properties bookings");
        };

        bookings.values().toArray().filter(
          func(booking) { booking.propertyId == propertyId }
        ).map(toBookingView);
      };
    };
  };

  public query ({ caller }) func listBookingsByPartner() : async [BookingView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only Partners can access this endpoint");
    };

    bookings.values().toArray().filter(
      func(booking) {
        switch (properties.get(booking.propertyId)) {
          case (null) { false };
          case (?property) { property.owner == caller };
        };
      }
    ).map(toBookingView);
  };
};
