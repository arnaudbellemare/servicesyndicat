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
          role: "admin" | "delegate" | "steward" | "member";
          phone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: "admin" | "delegate" | "steward" | "member";
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string | null;
          role?: "admin" | "delegate" | "steward" | "member";
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      members: {
        Row: {
          id: string;
          member_number: string;
          full_name: string;
          email: string | null;
          phone: string | null;
          workplace: string | null;
          department: string | null;
          job_title: string | null;
          hire_date: string | null;
          membership_date: string | null;
          status: "active" | "inactive" | "suspended" | "on_leave";
          dues_status: "current" | "overdue" | "exempt";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          member_number: string;
          full_name: string;
          email?: string | null;
          phone?: string | null;
          workplace?: string | null;
          department?: string | null;
          job_title?: string | null;
          hire_date?: string | null;
          membership_date?: string | null;
          status?: "active" | "inactive" | "suspended" | "on_leave";
          dues_status?: "current" | "overdue" | "exempt";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          member_number?: string;
          full_name?: string;
          email?: string | null;
          phone?: string | null;
          workplace?: string | null;
          department?: string | null;
          job_title?: string | null;
          hire_date?: string | null;
          membership_date?: string | null;
          status?: "active" | "inactive" | "suspended" | "on_leave";
          dues_status?: "current" | "overdue" | "exempt";
          updated_at?: string;
        };
        Relationships: [];
      };
      grievances: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          status: "submitted" | "under_review" | "in_negotiation" | "resolved" | "withdrawn" | "escalated";
          priority: "low" | "medium" | "high" | "urgent";
          category: "working_conditions" | "discrimination" | "harassment" | "wages" | "benefits" | "termination" | "other";
          member_name: string;
          member_email: string | null;
          member_phone: string | null;
          employer_name: string | null;
          workplace_location: string | null;
          resolution_date: string | null;
          created_by: string | null;
          assigned_to: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          status?: "submitted" | "under_review" | "in_negotiation" | "resolved" | "withdrawn" | "escalated";
          priority?: "low" | "medium" | "high" | "urgent";
          category?: "working_conditions" | "discrimination" | "harassment" | "wages" | "benefits" | "termination" | "other";
          member_name: string;
          member_email?: string | null;
          member_phone?: string | null;
          employer_name?: string | null;
          workplace_location?: string | null;
          resolution_date?: string | null;
          created_by?: string | null;
          assigned_to?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          status?: "submitted" | "under_review" | "in_negotiation" | "resolved" | "withdrawn" | "escalated";
          priority?: "low" | "medium" | "high" | "urgent";
          category?: "working_conditions" | "discrimination" | "harassment" | "wages" | "benefits" | "termination" | "other";
          member_name?: string;
          member_email?: string | null;
          member_phone?: string | null;
          employer_name?: string | null;
          workplace_location?: string | null;
          resolution_date?: string | null;
          created_by?: string | null;
          assigned_to?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      grievance_comments: {
        Row: {
          id: string;
          grievance_id: string;
          author_id: string | null;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          grievance_id: string;
          author_id?: string | null;
          body: string;
          created_at?: string;
        };
        Update: {
          body?: string;
        };
        Relationships: [
          {
            foreignKeyName: "grievance_comments_grievance_id_fkey";
            columns: ["grievance_id"];
            referencedRelation: "grievances";
            referencedColumns: ["id"];
          }
        ];
      };
      negotiations: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          status: "preparation" | "in_progress" | "stalled" | "agreement_reached" | "ratified" | "rejected";
          employer_name: string;
          sector: string | null;
          start_date: string | null;
          end_date: string | null;
          next_meeting_date: string | null;
          chief_negotiator: string | null;
          negotiation_team: string[] | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          status?: "preparation" | "in_progress" | "stalled" | "agreement_reached" | "ratified" | "rejected";
          employer_name: string;
          sector?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          next_meeting_date?: string | null;
          chief_negotiator?: string | null;
          negotiation_team?: string[] | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          status?: "preparation" | "in_progress" | "stalled" | "agreement_reached" | "ratified" | "rejected";
          employer_name?: string;
          sector?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          next_meeting_date?: string | null;
          chief_negotiator?: string | null;
          negotiation_team?: string[] | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      negotiation_proposals: {
        Row: {
          id: string;
          negotiation_id: string;
          category: "wages" | "benefits" | "working_hours" | "safety" | "grievance_procedure" | "other";
          description: string;
          union_position: string | null;
          employer_response: string | null;
          status: "proposed" | "under_discussion" | "accepted" | "rejected" | "compromised";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          negotiation_id: string;
          category: "wages" | "benefits" | "working_hours" | "safety" | "grievance_procedure" | "other";
          description: string;
          union_position?: string | null;
          employer_response?: string | null;
          status?: "proposed" | "under_discussion" | "accepted" | "rejected" | "compromised";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          category?: "wages" | "benefits" | "working_hours" | "safety" | "grievance_procedure" | "other";
          description?: string;
          union_position?: string | null;
          employer_response?: string | null;
          status?: "proposed" | "under_discussion" | "accepted" | "rejected" | "compromised";
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "negotiation_proposals_negotiation_id_fkey";
            columns: ["negotiation_id"];
            referencedRelation: "negotiations";
            referencedColumns: ["id"];
          }
        ];
      };
      assemblies: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          type: "general" | "special" | "ratification" | "strike_vote";
          scheduled_date: string;
          location: string | null;
          virtual_link: string | null;
          quorum_required: number;
          quorum_achieved: boolean;
          status: "scheduled" | "in_progress" | "completed" | "postponed" | "cancelled";
          minutes_url: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          type: "general" | "special" | "ratification" | "strike_vote";
          scheduled_date: string;
          location?: string | null;
          virtual_link?: string | null;
          quorum_required?: number;
          quorum_achieved?: boolean;
          status?: "scheduled" | "in_progress" | "completed" | "postponed" | "cancelled";
          minutes_url?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          type?: "general" | "special" | "ratification" | "strike_vote";
          scheduled_date?: string;
          location?: string | null;
          virtual_link?: string | null;
          quorum_required?: number;
          quorum_achieved?: boolean;
          status?: "scheduled" | "in_progress" | "completed" | "postponed" | "cancelled";
          minutes_url?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      assembly_attendance: {
        Row: {
          id: string;
          assembly_id: string;
          member_id: string;
          attended: boolean;
          proxy_for: string | null;
          voted: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          assembly_id: string;
          member_id: string;
          attended?: boolean;
          proxy_for?: string | null;
          voted?: boolean;
          created_at?: string;
        };
        Update: {
          attended?: boolean;
          proxy_for?: string | null;
          voted?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "assembly_attendance_assembly_id_fkey";
            columns: ["assembly_id"];
            referencedRelation: "assemblies";
            referencedColumns: ["id"];
          }
        ];
      };
      member_dues: {
        Row: {
          id: string;
          member_id: string;
          period_month: number;
          period_year: number;
          amount_due: number;
          amount_paid: number;
          payment_date: string | null;
          payment_method: "payroll_deduction" | "direct_deposit" | "cheque" | "cash" | null;
          status: "pending" | "partial" | "paid" | "overdue" | "waived";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          member_id: string;
          period_month: number;
          period_year: number;
          amount_due: number;
          amount_paid?: number;
          payment_date?: string | null;
          payment_method?: "payroll_deduction" | "direct_deposit" | "cheque" | "cash" | null;
          status?: "pending" | "partial" | "paid" | "overdue" | "waived";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          amount_due?: number;
          amount_paid?: number;
          payment_date?: string | null;
          payment_method?: "payroll_deduction" | "direct_deposit" | "cheque" | "cash" | null;
          status?: "pending" | "partial" | "paid" | "overdue" | "waived";
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "member_dues_member_id_fkey";
            columns: ["member_id"];
            referencedRelation: "members";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      grievance_status: "submitted" | "under_review" | "in_negotiation" | "resolved" | "withdrawn" | "escalated";
      grievance_priority: "low" | "medium" | "high" | "urgent";
      grievance_category: "working_conditions" | "discrimination" | "harassment" | "wages" | "benefits" | "termination" | "other";
      negotiation_status: "preparation" | "in_progress" | "stalled" | "agreement_reached" | "ratified" | "rejected";
      proposal_category: "wages" | "benefits" | "working_hours" | "safety" | "grievance_procedure" | "other";
      proposal_status: "proposed" | "under_discussion" | "accepted" | "rejected" | "compromised";
      assembly_type: "general" | "special" | "ratification" | "strike_vote";
      assembly_status: "scheduled" | "in_progress" | "completed" | "postponed" | "cancelled";
      dues_status: "pending" | "partial" | "paid" | "overdue" | "waived";
      payment_method: "payroll_deduction" | "direct_deposit" | "cheque" | "cash";
      member_status: "active" | "inactive" | "suspended" | "on_leave";
      user_role: "admin" | "delegate" | "steward" | "member";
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
export type Member = Tables<"members">;
export type Grievance = Tables<"grievances">;
export type GrievanceInsert = Inserts<"grievances">;
export type GrievanceUpdate = Updates<"grievances">;
export type GrievanceComment = Tables<"grievance_comments">;
export type Negotiation = Tables<"negotiations">;
export type NegotiationInsert = Inserts<"negotiations">;
export type NegotiationProposal = Tables<"negotiation_proposals">;
export type Assembly = Tables<"assemblies">;
export type AssemblyAttendance = Tables<"assembly_attendance">;
export type MemberDues = Tables<"member_dues">;

// Enums
export type GrievanceStatus = PublicSchema["Enums"]["grievance_status"];
export type GrievancePriority = PublicSchema["Enums"]["grievance_priority"];
export type GrievanceCategory = PublicSchema["Enums"]["grievance_category"];
export type NegotiationStatus = PublicSchema["Enums"]["negotiation_status"];
export type ProposalCategory = PublicSchema["Enums"]["proposal_category"];
export type ProposalStatus = PublicSchema["Enums"]["proposal_status"];
export type AssemblyType = PublicSchema["Enums"]["assembly_type"];
export type AssemblyStatus = PublicSchema["Enums"]["assembly_status"];
export type DuesStatus = PublicSchema["Enums"]["dues_status"];
export type PaymentMethod = PublicSchema["Enums"]["payment_method"];
export type MemberStatus = PublicSchema["Enums"]["member_status"];
export type UserRole = PublicSchema["Enums"]["user_role"];
