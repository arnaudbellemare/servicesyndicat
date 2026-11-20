export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          role: "admin" | "manager" | "accountant" | "maintenance" | "board_member" | "co_owner" | "tenant";
          phone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: "admin" | "manager" | "accountant" | "maintenance" | "board_member" | "co_owner" | "tenant";
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string | null;
          role?: "admin" | "manager" | "accountant" | "maintenance" | "board_member" | "co_owner" | "tenant";
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      buildings: {
        Row: {
          id: string;
          name: string;
          address: string;
          city: string;
          postal_code: string | null;
          total_units: number;
          year_built: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          address: string;
          city: string;
          postal_code?: string | null;
          total_units: number;
          year_built?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          address?: string;
          city?: string;
          postal_code?: string | null;
          total_units?: number;
          year_built?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      units: {
        Row: {
          id: string;
          building_id: string;
          unit_number: string;
          floor: number | null;
          type: "studio" | "1br" | "2br" | "3br" | "4br+" | "commercial" | "other";
          area_sqft: number | null;
          parking_spots: number;
          share_percentage: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          unit_number: string;
          floor?: number | null;
          type?: "studio" | "1br" | "2br" | "3br" | "4br+" | "commercial" | "other";
          area_sqft?: number | null;
          parking_spots?: number;
          share_percentage?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          building_id?: string;
          unit_number?: string;
          floor?: number | null;
          type?: "studio" | "1br" | "2br" | "3br" | "4br+" | "commercial" | "other";
          area_sqft?: number | null;
          parking_spots?: number;
          share_percentage?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "units_building_id_fkey";
            columns: ["building_id"];
            referencedRelation: "buildings";
            referencedColumns: ["id"];
          }
        ];
      };
      co_owners: {
        Row: {
          id: string;
          profile_id: string;
          unit_id: string;
          ownership_date: string | null;
          status: "active" | "inactive";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          unit_id: string;
          ownership_date?: string | null;
          status?: "active" | "inactive";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          unit_id?: string;
          ownership_date?: string | null;
          status?: "active" | "inactive";
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "co_owners_unit_id_fkey";
            columns: ["unit_id"];
            referencedRelation: "units";
            referencedColumns: ["id"];
          }
        ];
      };
      requests: {
        Row: {
          id: string;
          unit_id: string | null;
          title: string;
          description: string | null;
          category: "plumbing" | "electrical" | "hvac" | "structural" | "common_area" | "appliance" | "pest" | "other";
          status: "submitted" | "assigned" | "in_progress" | "completed" | "rejected" | "on_hold";
          priority: "low" | "medium" | "high" | "urgent";
          created_by: string | null;
          assigned_to: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          unit_id?: string | null;
          title: string;
          description?: string | null;
          category?: "plumbing" | "electrical" | "hvac" | "structural" | "common_area" | "appliance" | "pest" | "other";
          status?: "submitted" | "assigned" | "in_progress" | "completed" | "rejected" | "on_hold";
          priority?: "low" | "medium" | "high" | "urgent";
          created_by?: string | null;
          assigned_to?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          category?: "plumbing" | "electrical" | "hvac" | "structural" | "common_area" | "appliance" | "pest" | "other";
          status?: "submitted" | "assigned" | "in_progress" | "completed" | "rejected" | "on_hold";
          priority?: "low" | "medium" | "high" | "urgent";
          assigned_to?: string | null;
          completed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "requests_unit_id_fkey";
            columns: ["unit_id"];
            referencedRelation: "units";
            referencedColumns: ["id"];
          }
        ];
      };
      request_comments: {
        Row: {
          id: string;
          request_id: string;
          author_id: string | null;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          request_id: string;
          author_id?: string | null;
          body: string;
          created_at?: string;
        };
        Update: {
          body?: string;
        };
        Relationships: [
          {
            foreignKeyName: "request_comments_request_id_fkey";
            columns: ["request_id"];
            referencedRelation: "requests";
            referencedColumns: ["id"];
          }
        ];
      };
      condo_fees: {
        Row: {
          id: string;
          unit_id: string;
          period_month: number;
          period_year: number;
          amount_due: number;
          amount_paid: number;
          payment_date: string | null;
          payment_method: "bank_transfer" | "cheque" | "online" | "cash" | null;
          status: "pending" | "partial" | "paid" | "overdue" | "waived";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          unit_id: string;
          period_month: number;
          period_year: number;
          amount_due: number;
          amount_paid?: number;
          payment_date?: string | null;
          payment_method?: "bank_transfer" | "cheque" | "online" | "cash" | null;
          status?: "pending" | "partial" | "paid" | "overdue" | "waived";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          amount_due?: number;
          amount_paid?: number;
          payment_date?: string | null;
          payment_method?: "bank_transfer" | "cheque" | "online" | "cash" | null;
          status?: "pending" | "partial" | "paid" | "overdue" | "waived";
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "condo_fees_unit_id_fkey";
            columns: ["unit_id"];
            referencedRelation: "units";
            referencedColumns: ["id"];
          }
        ];
      };
      meetings: {
        Row: {
          id: string;
          building_id: string;
          title: string;
          description: string | null;
          type: "annual_general" | "special" | "board" | "information";
          scheduled_date: string;
          location: string | null;
          virtual_link: string | null;
          status: "scheduled" | "completed" | "cancelled" | "postponed";
          minutes_url: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          title: string;
          description?: string | null;
          type?: "annual_general" | "special" | "board" | "information";
          scheduled_date: string;
          location?: string | null;
          virtual_link?: string | null;
          status?: "scheduled" | "completed" | "cancelled" | "postponed";
          minutes_url?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          type?: "annual_general" | "special" | "board" | "information";
          scheduled_date?: string;
          location?: string | null;
          virtual_link?: string | null;
          status?: "scheduled" | "completed" | "cancelled" | "postponed";
          minutes_url?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meetings_building_id_fkey";
            columns: ["building_id"];
            referencedRelation: "buildings";
            referencedColumns: ["id"];
          }
        ];
      };
      announcements: {
        Row: {
          id: string;
          building_id: string;
          title: string;
          content: string;
          category: "maintenance" | "financial" | "event" | "emergency" | "general";
          published_at: string | null;
          expires_at: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          title: string;
          content: string;
          category?: "maintenance" | "financial" | "event" | "emergency" | "general";
          published_at?: string | null;
          expires_at?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          content?: string;
          category?: "maintenance" | "financial" | "event" | "emergency" | "general";
          published_at?: string | null;
          expires_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "announcements_building_id_fkey";
            columns: ["building_id"];
            referencedRelation: "buildings";
            referencedColumns: ["id"];
          }
        ];
      };
      documents: {
        Row: {
          id: string;
          building_id: string;
          title: string;
          description: string | null;
          category: "declaration" | "by_laws" | "insurance" | "inspection" | "financial" | "minutes" | "other";
          file_url: string;
          file_name: string;
          file_size: number | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          title: string;
          description?: string | null;
          category?: "declaration" | "by_laws" | "insurance" | "inspection" | "financial" | "minutes" | "other";
          file_url: string;
          file_name: string;
          file_size?: number | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          category?: "declaration" | "by_laws" | "insurance" | "inspection" | "financial" | "minutes" | "other";
          file_url?: string;
          file_name?: string;
          file_size?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "documents_building_id_fkey";
            columns: ["building_id"];
            referencedRelation: "buildings";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: "admin" | "manager" | "accountant" | "maintenance" | "board_member" | "co_owner" | "tenant";
      unit_type: "studio" | "1br" | "2br" | "3br" | "4br+" | "commercial" | "other";
      request_category: "plumbing" | "electrical" | "hvac" | "structural" | "common_area" | "appliance" | "pest" | "other";
      request_status: "submitted" | "assigned" | "in_progress" | "completed" | "rejected" | "on_hold";
      request_priority: "low" | "medium" | "high" | "urgent";
      fee_status: "pending" | "partial" | "paid" | "overdue" | "waived";
      fee_payment_method: "bank_transfer" | "cheque" | "online" | "cash";
      meeting_type: "annual_general" | "special" | "board" | "information";
      meeting_status: "scheduled" | "completed" | "cancelled" | "postponed";
      announcement_category: "maintenance" | "financial" | "event" | "emergency" | "general";
      document_category: "declaration" | "by_laws" | "insurance" | "inspection" | "financial" | "minutes" | "other";
    };
    CompositeTypes: Record<string, never>;
  };
}

type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];

export type Inserts<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];

export type Updates<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];

// Convenience exports
export type UserProfile = Tables<"profiles">;
export type Building = Tables<"buildings">;
export type Unit = Tables<"units">;
export type CoOwner = Tables<"co_owners">;
export type Request = Tables<"requests">;
export type RequestInsert = Inserts<"requests">;
export type RequestUpdate = Updates<"requests">;
export type RequestComment = Tables<"request_comments">;
export type CondoFee = Tables<"condo_fees">;
export type Meeting = Tables<"meetings">;
export type Announcement = Tables<"announcements">;
export type Document = Tables<"documents">;

// Enums
export type UserRole = PublicSchema["Enums"]["user_role"];
export type UnitType = PublicSchema["Enums"]["unit_type"];
export type RequestCategory = PublicSchema["Enums"]["request_category"];
export type RequestStatus = PublicSchema["Enums"]["request_status"];
export type RequestPriority = PublicSchema["Enums"]["request_priority"];
export type FeeStatus = PublicSchema["Enums"]["fee_status"];
export type FeePaymentMethod = PublicSchema["Enums"]["fee_payment_method"];
export type MeetingType = PublicSchema["Enums"]["meeting_type"];
export type MeetingStatus = PublicSchema["Enums"]["meeting_status"];
export type AnnouncementCategory = PublicSchema["Enums"]["announcement_category"];
export type DocumentCategory = PublicSchema["Enums"]["document_category"];
