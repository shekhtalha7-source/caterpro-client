export type ActivityAction =
  | "USER_REGISTERED"
  | "USER_APPROVED"
  | "USER_REJECTED"
  | "USER_SUSPENDED"
  | "USER_ACTIVATED"
  | "USER_ROLE_CHANGED"
  | "CATEGORY_CREATED"
  | "CATEGORY_UPDATED"
  | "CATEGORY_DELETED"
  | "PACKAGE_CREATED"
  | "PACKAGE_UPDATED"
  | "PACKAGE_DELETED"
  | "BOOKING_CREATED"
  | "BOOKING_CONFIRMED"
  | "BOOKING_CANCELLED"
  | "BOOKING_STATUS_CHANGED"
  | "PAYMENT_SUCCEEDED"
  | "PAYMENT_FAILED"
  | "REVIEW_SUBMITTED";

export type ActivityEntityType =
  | "user"
  | "category"
  | "package"
  | "booking"
  | "payment"
  | "review";

export type ActivityActorRole =
  | "customer"
  | "cateringManager"
  | "admin"
  | "system";

export interface Activity {
  _id: string;
  actorId?: string;
  actorName: string;
  actorRole: ActivityActorRole;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityId: string;
  description: string;
  createdAt: string;
}

export interface ActivityPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ActivityListResult {
  data: Activity[];
  pagination: ActivityPagination;
}

export interface ActivityStatistics {
  totalActivities: number;
  userActivities: number;
  bookingActivities: number;
  packageActivities: number;
  categoryActivities: number;
  paymentActivities: number;
  reviewActivities: number;
}