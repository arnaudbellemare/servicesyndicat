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
      // Buildings
      buildings: {
        Row: {
          id: string;
          name: string;
          address: string;
          city: string;
          postal_code: string;
          construction_year: number | null;
          total_units: number;
          total_square_feet: number | null;
          syndicate_name: string;
          fiscal_year_start: string;
          fiscal_year_end: string;
          manager_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          address: string;
          city: string;
          postal_code: string;
          construction_year?: number | null;
          total_units: number;
          total_square_feet?: number | null;
          syndicate_name: string;
          fiscal_year_start: string;
          fiscal_year_end: string;
          manager_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          address?: string;
          city?: string;
          postal_code?: string;
          construction_year?: number | null;
          total_units?: number;
          total_square_feet?: number | null;
          syndicate_name?: string;
          fiscal_year_start?: string;
          fiscal_year_end?: string;
          manager_id?: string | null;
          updated_at?: string;
        };
      };

      // Units (condo/apartments)
      units: {
        Row: {
          id: string;
          building_id: string;
          unit_number: string;
          floor: number | null;
          unit_type: "studio" | "1_bedroom" | "2_bedroom" | "3_bedroom" | "penthouse" | "commercial" | "other";
          square_feet: number | null;
          share_percentage: number;
          parking_spots: number;
          locker_count: number;
          current_status: "occupied_owner" | "occupied_tenant" | "vacant" | "under_renovation";
          monthly_condo_fee: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          unit_number: string;
          floor?: number | null;
          unit_type: "studio" | "1_bedroom" | "2_bedroom" | "3_bedroom" | "penthouse" | "commercial" | "other";
          square_feet?: number | null;
          share_percentage: number;
          parking_spots?: number;
          locker_count?: number;
          current_status?: "occupied_owner" | "occupied_tenant" | "vacant" | "under_renovation";
          monthly_condo_fee: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          unit_number?: string;
          floor?: number | null;
          unit_type?: "studio" | "1_bedroom" | "2_bedroom" | "3_bedroom" | "penthouse" | "commercial" | "other";
          square_feet?: number | null;
          share_percentage?: number;
          parking_spots?: number;
          locker_count?: number;
          current_status?: "occupied_owner" | "occupied_tenant" | "vacant" | "under_renovation";
          monthly_condo_fee?: number;
          updated_at?: string;
        };
      };

      // Co-owners
      co_owners: {
        Row: {
          id: string;
          unit_id: string;
          first_name: string;
          last_name: string;
          email: string;
          phone: string | null;
          mobile: string | null;
          is_primary: boolean;
          is_board_member: boolean;
          board_role: "president" | "vice_president" | "secretary" | "treasurer" | "member" | null;
          emergency_contact_name: string | null;
          emergency_contact_phone: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          unit_id: string;
          first_name: string;
          last_name: string;
          email: string;
          phone?: string | null;
          mobile?: string | null;
          is_primary?: boolean;
          is_board_member?: boolean;
          board_role?: "president" | "vice_president" | "secretary" | "treasurer" | "member" | null;
          emergency_contact_name?: string | null;
          emergency_contact_phone?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          first_name?: string;
          last_name?: string;
          email?: string;
          phone?: string | null;
          mobile?: string | null;
          is_primary?: boolean;
          is_board_member?: boolean;
          board_role?: "president" | "vice_president" | "secretary" | "treasurer" | "member" | null;
          emergency_contact_name?: string | null;
          emergency_contact_phone?: string | null;
          notes?: string | null;
          updated_at?: string;
        };
      };

      // Tenants
      tenants: {
        Row: {
          id: string;
          unit_id: string;
          first_name: string;
          last_name: string;
          email: string | null;
          phone: string | null;
          lease_start: string;
          lease_end: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          unit_id: string;
          first_name: string;
          last_name: string;
          email?: string | null;
          phone?: string | null;
          lease_start: string;
          lease_end: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          first_name?: string;
          last_name?: string;
          email?: string | null;
          phone?: string | null;
          lease_start?: string;
          lease_end?: string;
          is_active?: boolean;
          updated_at?: string;
        };
      };

      // Tenant documents (lease, insurance proof, rules ack)
      tenant_documents: {
        Row: {
          id: string;
          tenant_id: string;
          document_type: "lease" | "insurance_proof" | "rules_ack";
          file_url: string;
          file_name: string | null;
          file_size: number | null;
          validation_status: "pending" | "approved" | "rejected";
          required_at: string | null;
          required_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          document_type: "lease" | "insurance_proof" | "rules_ack";
          file_url: string;
          file_name?: string | null;
          file_size?: number | null;
          validation_status?: "pending" | "approved" | "rejected";
          required_at?: string | null;
          required_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          document_type?: "lease" | "insurance_proof" | "rules_ack";
          file_url?: string;
          file_name?: string | null;
          file_size?: number | null;
          validation_status?: "pending" | "approved" | "rejected";
          required_at?: string | null;
          required_by?: string | null;
          updated_at?: string;
        };
      };

      // Document requirements (per unit)
      document_requirements: {
        Row: {
          id: string;
          unit_id: string;
          document_type: "lease" | "insurance_proof" | "rules_ack";
          required_at: string;
          required_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          unit_id: string;
          document_type: "lease" | "insurance_proof" | "rules_ack";
          required_at: string;
          required_by?: string | null;
          created_at?: string;
        };
        Update: {
          required_at?: string;
          required_by?: string | null;
        };
      };

      // Financial - Condo Fees
      condo_fees: {
        Row: {
          id: string;
          unit_id: string;
          period_month: number;
          period_year: number;
          base_amount: number;
          special_assessment_amount: number;
          penalty_amount: number;
          penalty_type: "late_fee" | "nsf_fee" | "admin_fee" | null;
          penalty_reason: string | null;
          penalty_tenant_related: boolean;
          credit_amount: number;
          total_amount: number;
          amount_paid: number;
          balance: number;
          due_date: string;
          status: "pending" | "partial" | "paid" | "overdue" | "waived";
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          unit_id: string;
          period_month: number;
          period_year: number;
          base_amount: number;
          special_assessment_amount?: number;
          penalty_amount?: number;
          penalty_type?: "late_fee" | "nsf_fee" | "admin_fee" | null;
          penalty_reason?: string | null;
          penalty_tenant_related?: boolean;
          credit_amount?: number;
          total_amount: number;
          amount_paid?: number;
          balance: number;
          due_date: string;
          status?: "pending" | "partial" | "paid" | "overdue" | "waived";
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          base_amount?: number;
          special_assessment_amount?: number;
          penalty_amount?: number;
          penalty_type?: "late_fee" | "nsf_fee" | "admin_fee" | null;
          penalty_reason?: string | null;
          penalty_tenant_related?: boolean;
          credit_amount?: number;
          total_amount?: number;
          amount_paid?: number;
          balance?: number;
          due_date?: string;
          status?: "pending" | "partial" | "paid" | "overdue" | "waived";
          notes?: string | null;
          updated_at?: string;
        };
      };

      // Payments
      payments: {
        Row: {
          id: string;
          unit_id: string;
          condo_fee_ids: string[];
          amount: number;
          payment_date: string;
          payment_method: "check" | "bank_transfer" | "cash" | "online" | "pre_authorized";
          reference_number: string | null;
          notes: string | null;
          received_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          unit_id: string;
          condo_fee_ids: string[];
          amount: number;
          payment_date: string;
          payment_method: "check" | "bank_transfer" | "cash" | "online" | "pre_authorized";
          reference_number?: string | null;
          notes?: string | null;
          received_by?: string | null;
          created_at?: string;
        };
        Update: {
          amount?: number;
          payment_date?: string;
          payment_method?: "check" | "bank_transfer" | "cash" | "online" | "pre_authorized";
          reference_number?: string | null;
          notes?: string | null;
          received_by?: string | null;
        };
      };

      // Pre-authorized payment methods (PAD / Prélèvement préautorisé)
      pre_authorized_payment_methods: {
        Row: {
          id: string;
          unit_id: string;
          co_owner_id: string | null;
          status: "pending" | "active" | "failed" | "cancelled" | "expired";
          last_four: string | null;
          bank_name: string | null;
          processor_token_id: string | null;
          void_cheque_path: string | null;
          signed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          unit_id: string;
          co_owner_id?: string | null;
          status?: "pending" | "active" | "failed" | "cancelled" | "expired";
          last_four?: string | null;
          bank_name?: string | null;
          processor_token_id?: string | null;
          void_cheque_path?: string | null;
          signed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: "pending" | "active" | "failed" | "cancelled" | "expired";
          last_four?: string | null;
          bank_name?: string | null;
          processor_token_id?: string | null;
          void_cheque_path?: string | null;
          signed_at?: string | null;
          updated_at?: string;
        };
      };

      // Unit charges: supplier invoices charged back to co-owners (plumber, repairs)
      unit_charges: {
        Row: {
          id: string;
          unit_id: string;
          building_id: string;
          vendor_name: string;
          amount: number;
          description: string | null;
          report_notes: string | null;
          invoice_document_url: string | null;
          source_request_id: string | null;
          status: "pending" | "paid" | "cancelled";
          payment_id: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          unit_id: string;
          building_id: string;
          vendor_name: string;
          amount: number;
          description?: string | null;
          report_notes?: string | null;
          invoice_document_url?: string | null;
          source_request_id?: string | null;
          status?: "pending" | "paid" | "cancelled";
          payment_id?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: "pending" | "paid" | "cancelled";
          payment_id?: string | null;
          updated_at?: string;
        };
      };

      // Requests / Complaints
      requests: {
        Row: {
          id: string;
          building_id: string;
          unit_id: string | null;
          submitted_by_co_owner_id: string | null;
          submitted_by_tenant_id: string | null;
          category: "maintenance" | "complaint" | "question" | "administrative" | "rule_violation" | "emergency" | "other";
          priority: "low" | "medium" | "high" | "urgent";
          status: "new" | "in_review" | "assigned" | "in_progress" | "waiting_info" | "resolved" | "closed" | "cancelled";
          subject: string;
          description: string;
          internal_notes: string | null;
          assigned_to: string | null;
          target_resolution_date: string | null;
          actual_resolution_date: string | null;
          resolution_summary: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          unit_id?: string | null;
          submitted_by_co_owner_id?: string | null;
          submitted_by_tenant_id?: string | null;
          category: "maintenance" | "complaint" | "question" | "administrative" | "rule_violation" | "emergency" | "other";
          priority?: "low" | "medium" | "high" | "urgent";
          status?: "new" | "in_review" | "assigned" | "in_progress" | "waiting_info" | "resolved" | "closed" | "cancelled";
          subject: string;
          description: string;
          internal_notes?: string | null;
          assigned_to?: string | null;
          target_resolution_date?: string | null;
          actual_resolution_date?: string | null;
          resolution_summary?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          category?: "maintenance" | "complaint" | "question" | "administrative" | "rule_violation" | "emergency" | "other";
          priority?: "low" | "medium" | "high" | "urgent";
          status?: "new" | "in_review" | "assigned" | "in_progress" | "waiting_info" | "resolved" | "closed" | "cancelled";
          subject?: string;
          description?: string;
          internal_notes?: string | null;
          assigned_to?: string | null;
          target_resolution_date?: string | null;
          actual_resolution_date?: string | null;
          resolution_summary?: string | null;
          updated_at?: string;
        };
      };

      // Work Orders / Projects
      work_orders: {
        Row: {
          id: string;
          building_id: string;
          unit_id: string | null;
          related_request_id: string | null;
          type: "repair" | "maintenance" | "inspection" | "improvement" | "project" | "emergency";
          category: "plumbing" | "electrical" | "hvac" | "elevator" | "structural" | "cosmetic" | "cleaning" | "security" | "other";
          priority: "low" | "medium" | "high" | "urgent";
          status: "draft" | "approved" | "scheduled" | "in_progress" | "on_hold" | "completed" | "cancelled";
          title: string;
          description: string;
          estimated_cost: number | null;
          actual_cost: number | null;
          vendor_id: string | null;
          scheduled_date: string | null;
          completed_date: string | null;
          warranty_expiry: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          unit_id?: string | null;
          related_request_id?: string | null;
          type: "repair" | "maintenance" | "inspection" | "improvement" | "project" | "emergency";
          category: "plumbing" | "electrical" | "hvac" | "elevator" | "structural" | "cosmetic" | "cleaning" | "security" | "other";
          priority?: "low" | "medium" | "high" | "urgent";
          status?: "draft" | "approved" | "scheduled" | "in_progress" | "on_hold" | "completed" | "cancelled";
          title: string;
          description: string;
          estimated_cost?: number | null;
          actual_cost?: number | null;
          vendor_id?: string | null;
          scheduled_date?: string | null;
          completed_date?: string | null;
          warranty_expiry?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          type?: "repair" | "maintenance" | "inspection" | "improvement" | "project" | "emergency";
          category?: "plumbing" | "electrical" | "hvac" | "elevator" | "structural" | "cosmetic" | "cleaning" | "security" | "other";
          priority?: "low" | "medium" | "high" | "urgent";
          status?: "draft" | "approved" | "scheduled" | "in_progress" | "on_hold" | "completed" | "cancelled";
          title?: string;
          description?: string;
          estimated_cost?: number | null;
          actual_cost?: number | null;
          vendor_id?: string | null;
          scheduled_date?: string | null;
          completed_date?: string | null;
          warranty_expiry?: string | null;
          updated_at?: string;
        };
      };

      // Documents
      documents: {
        Row: {
          id: string;
          building_id: string;
          category: "minutes" | "regulations" | "contracts" | "financial" | "insurance" | "maintenance" | "correspondence" | "legal" | "other";
          title: string;
          description: string | null;
          file_url: string;
          file_type: string;
          file_size: number;
          uploaded_by: string;
          is_board_only: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          category: "minutes" | "regulations" | "contracts" | "financial" | "insurance" | "maintenance" | "correspondence" | "legal" | "other";
          title: string;
          description?: string | null;
          file_url: string;
          file_type: string;
          file_size: number;
          uploaded_by: string;
          is_board_only?: boolean;
          created_at?: string;
        };
        Update: {
          category?: "minutes" | "regulations" | "contracts" | "financial" | "insurance" | "maintenance" | "correspondence" | "legal" | "other";
          title?: string;
          description?: string | null;
          is_board_only?: boolean;
        };
      };
      chart_of_accounts: {
        Row: {
          id: string;
          building_id: string;
          code: string;
          name: string;
          name_en: string | null;
          account_type: "asset" | "liability" | "equity" | "revenue" | "expense";
          category: "cash" | "receivable" | "inventory" | "prepaid" | "fixed_asset" | "payable" | "accrued" | "debt" | "reserve" | "condo_fees" | "other_revenue" | "penalty_revenue" | "operating" | "maintenance" | "utility" | "insurance" | "admin";
          parent_id: string | null;
          is_bank_account: boolean;
          bank_account_number: string | null;
          is_active: boolean;
          opening_balance: number;
          current_balance: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          code: string;
          name: string;
          name_en?: string | null;
          account_type: "asset" | "liability" | "equity" | "revenue" | "expense";
          category: "cash" | "receivable" | "inventory" | "prepaid" | "fixed_asset" | "payable" | "accrued" | "debt" | "reserve" | "condo_fees" | "other_revenue" | "penalty_revenue" | "operating" | "maintenance" | "utility" | "insurance" | "admin";
          parent_id?: string | null;
          is_bank_account?: boolean;
          bank_account_number?: string | null;
          is_active?: boolean;
          opening_balance?: number;
          current_balance?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          code?: string;
          name?: string;
          name_en?: string | null;
          account_type?: "asset" | "liability" | "equity" | "revenue" | "expense";
          category?: "cash" | "receivable" | "inventory" | "prepaid" | "fixed_asset" | "payable" | "accrued" | "debt" | "reserve" | "condo_fees" | "other_revenue" | "penalty_revenue" | "operating" | "maintenance" | "utility" | "insurance" | "admin";
          parent_id?: string | null;
          is_bank_account?: boolean;
          bank_account_number?: string | null;
          is_active?: boolean;
          opening_balance?: number;
          current_balance?: number;
          updated_at?: string;
        };
      };
      journal_entries: {
        Row: {
          id: string;
          building_id: string;
          entry_number: string;
          entry_date: string;
          posting_date: string;
          description: string;
          reference: string | null;
          entry_type: "regular" | "adjusting" | "reversing" | "opening" | "closing";
          total_debit: number;
          total_credit: number;
          is_posted: boolean;
          posted_at: string | null;
          posted_by: string | null;
          reversed_entry_id: string | null;
          supporting_document_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          entry_number: string;
          entry_date: string;
          posting_date: string;
          description: string;
          reference?: string | null;
          entry_type?: "regular" | "adjusting" | "reversing" | "opening" | "closing";
          total_debit?: number;
          total_credit?: number;
          is_posted?: boolean;
          posted_at?: string | null;
          posted_by?: string | null;
          reversed_entry_id?: string | null;
          supporting_document_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          entry_number?: string;
          entry_date?: string;
          posting_date?: string;
          description?: string;
          reference?: string | null;
          entry_type?: "regular" | "adjusting" | "reversing" | "opening" | "closing";
          total_debit?: number;
          total_credit?: number;
          is_posted?: boolean;
          posted_at?: string | null;
          posted_by?: string | null;
          reversed_entry_id?: string | null;
          supporting_document_url?: string | null;
          updated_at?: string;
        };
      };
      journal_entry_lines: {
        Row: {
          id: string;
          journal_entry_id: string;
          account_id: string;
          description: string | null;
          debit: number;
          credit: number;
          line_number: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          journal_entry_id: string;
          account_id: string;
          description?: string | null;
          debit?: number;
          credit?: number;
          line_number: number;
          created_at?: string;
        };
        Update: {
          account_id?: string;
          description?: string | null;
          debit?: number;
          credit?: number;
          line_number?: number;
        };
      };
      // Phase 2: Enhanced Accounting Tables
      budget_versions: {
        Row: {
          id: string;
          budget_id: string;
          version_number: number;
          created_by: string | null;
          created_at: string;
          notes: string | null;
          status: "draft" | "approved" | "active" | "superseded";
        };
        Insert: {
          id?: string;
          budget_id: string;
          version_number: number;
          created_by?: string | null;
          created_at?: string;
          notes?: string | null;
          status?: "draft" | "approved" | "active" | "superseded";
        };
        Update: {
          version_number?: number;
          created_by?: string | null;
          notes?: string | null;
          status?: "draft" | "approved" | "active" | "superseded";
        };
      };
      vendors: {
        Row: {
          id: string;
          building_id: string;
          company_name: string;
          contact_name: string | null;
          email: string | null;
          phone: string | null;
          mobile: string | null;
          address: string | null;
          city: string | null;
          province: string | null;
          postal_code: string | null;
          country: string;
          website: string | null;
          account_number: string | null;
          payment_terms: number;
          preferred_payment_method: "check" | "bank_transfer" | "credit_card";
          bank_account_number: string | null;
          bank_routing_number: string | null;
          tax_id: string | null;
          is_active: boolean;
          category: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          company_name: string;
          contact_name?: string | null;
          email?: string | null;
          phone?: string | null;
          mobile?: string | null;
          address?: string | null;
          city?: string | null;
          province?: string | null;
          postal_code?: string | null;
          country?: string;
          website?: string | null;
          account_number?: string | null;
          payment_terms?: number;
          preferred_payment_method?: "check" | "bank_transfer" | "credit_card";
          bank_account_number?: string | null;
          bank_routing_number?: string | null;
          tax_id?: string | null;
          is_active?: boolean;
          category?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          company_name?: string;
          contact_name?: string | null;
          email?: string | null;
          phone?: string | null;
          mobile?: string | null;
          address?: string | null;
          city?: string | null;
          province?: string | null;
          postal_code?: string | null;
          website?: string | null;
          account_number?: string | null;
          payment_terms?: number;
          preferred_payment_method?: "check" | "bank_transfer" | "credit_card";
          bank_account_number?: string | null;
          bank_routing_number?: string | null;
          tax_id?: string | null;
          is_active?: boolean;
          category?: string | null;
          notes?: string | null;
          updated_at?: string;
        };
      };
      invoices: {
        Row: {
          id: string;
          building_id: string;
          vendor_id: string | null;
          invoice_number: string;
          reference_number: string | null;
          po_number: string | null;
          invoice_date: string;
          due_date: string;
          received_date: string | null;
          subtotal: number;
          tax_amount: number;
          total_amount: number;
          amount_paid: number;
          amount_due: number;
          status: "draft" | "pending_approval" | "approved" | "partially_paid" | "paid" | "rejected" | "cancelled";
          fund_type: "operating" | "reserve";
          expense_account_id: string | null;
          description: string | null;
          notes: string | null;
          internal_notes: string | null;
          document_url: string | null;
          journal_entry_id: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          vendor_id?: string | null;
          invoice_number: string;
          reference_number?: string | null;
          po_number?: string | null;
          invoice_date: string;
          due_date: string;
          received_date?: string | null;
          subtotal?: number;
          tax_amount?: number;
          total_amount?: number;
          amount_paid?: number;
          status?: "draft" | "pending_approval" | "approved" | "partially_paid" | "paid" | "rejected" | "cancelled";
          fund_type?: "operating" | "reserve";
          expense_account_id?: string | null;
          description?: string | null;
          notes?: string | null;
          internal_notes?: string | null;
          document_url?: string | null;
          journal_entry_id?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          vendor_id?: string | null;
          invoice_number?: string;
          reference_number?: string | null;
          po_number?: string | null;
          invoice_date?: string;
          due_date?: string;
          received_date?: string | null;
          subtotal?: number;
          tax_amount?: number;
          total_amount?: number;
          amount_paid?: number;
          status?: "draft" | "pending_approval" | "approved" | "partially_paid" | "paid" | "rejected" | "cancelled";
          fund_type?: "operating" | "reserve";
          expense_account_id?: string | null;
          description?: string | null;
          notes?: string | null;
          internal_notes?: string | null;
          document_url?: string | null;
          journal_entry_id?: string | null;
          updated_at?: string;
        };
      };
      invoice_approvals: {
        Row: {
          id: string;
          invoice_id: string;
          approver_id: string | null;
          approval_level: number;
          status: "pending" | "approved" | "rejected";
          comments: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          invoice_id: string;
          approver_id?: string | null;
          approval_level?: number;
          status?: "pending" | "approved" | "rejected";
          comments?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          approver_id?: string | null;
          approval_level?: number;
          status?: "pending" | "approved" | "rejected";
          comments?: string | null;
          updated_at?: string;
        };
      };
      bank_accounts: {
        Row: {
          id: string;
          building_id: string;
          account_name: string;
          account_number: string;
          bank_name: string;
          bank_routing_number: string | null;
          account_type: "checking" | "savings" | "investment" | "reserve";
          fund_type: "operating" | "reserve" | "investment";
          currency: string;
          opening_balance: number;
          current_balance: number;
          is_active: boolean;
          chart_account_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          account_name: string;
          account_number: string;
          bank_name: string;
          bank_routing_number?: string | null;
          account_type?: "checking" | "savings" | "investment" | "reserve";
          fund_type?: "operating" | "reserve" | "investment";
          currency?: string;
          opening_balance?: number;
          current_balance?: number;
          is_active?: boolean;
          chart_account_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          account_name?: string;
          account_number?: string;
          bank_name?: string;
          bank_routing_number?: string | null;
          account_type?: "checking" | "savings" | "investment" | "reserve";
          fund_type?: "operating" | "reserve" | "investment";
          currency?: string;
          opening_balance?: number;
          current_balance?: number;
          is_active?: boolean;
          chart_account_id?: string | null;
          updated_at?: string;
        };
      };
      deposits: {
        Row: {
          id: string;
          building_id: string;
          deposit_number: string;
          deposit_type: "bank_direct_debit" | "check" | "cash" | "mixed";
          deposit_date: string;
          expected_clearance_date: string | null;
          bank_account_id: string | null;
          quantity: number;
          total_amount: number;
          status: "pending" | "deposited" | "cleared" | "rejected";
          notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          deposit_number: string;
          deposit_type?: "bank_direct_debit" | "check" | "cash" | "mixed";
          deposit_date: string;
          expected_clearance_date?: string | null;
          bank_account_id?: string | null;
          quantity?: number;
          total_amount?: number;
          status?: "pending" | "deposited" | "cleared" | "rejected";
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          deposit_number?: string;
          deposit_type?: "bank_direct_debit" | "check" | "cash" | "mixed";
          deposit_date?: string;
          expected_clearance_date?: string | null;
          bank_account_id?: string | null;
          quantity?: number;
          total_amount?: number;
          status?: "pending" | "deposited" | "cleared" | "rejected";
          notes?: string | null;
          updated_at?: string;
        };
      };
      deposit_lines: {
        Row: {
          id: string;
          deposit_id: string;
          payment_id: string | null;
          amount: number;
          line_number: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          deposit_id: string;
          payment_id?: string | null;
          amount: number;
          line_number?: number | null;
          created_at?: string;
        };
        Update: {
          payment_id?: string | null;
          amount?: number;
          line_number?: number | null;
        };
      };
      investments: {
        Row: {
          id: string;
          building_id: string;
          investment_name: string;
          institution: string;
          account_number: string | null;
          investment_type: "gic" | "bond" | "term_deposit" | "mutual_fund" | "other";
          cost_basis: number;
          current_value: number | null;
          interest_rate: number | null;
          maturity_amount: number | null;
          purchase_date: string;
          maturity_date: string | null;
          status: "active" | "matured" | "redeemed";
          bank_account_id: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          investment_name: string;
          institution: string;
          account_number?: string | null;
          investment_type?: "gic" | "bond" | "term_deposit" | "mutual_fund" | "other";
          cost_basis: number;
          current_value?: number | null;
          interest_rate?: number | null;
          maturity_amount?: number | null;
          purchase_date: string;
          maturity_date?: string | null;
          status?: "active" | "matured" | "redeemed";
          bank_account_id?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          investment_name?: string;
          institution?: string;
          account_number?: string | null;
          investment_type?: "gic" | "bond" | "term_deposit" | "mutual_fund" | "other";
          cost_basis?: number;
          current_value?: number | null;
          interest_rate?: number | null;
          maturity_amount?: number | null;
          purchase_date?: string;
          maturity_date?: string | null;
          status?: "active" | "matured" | "redeemed";
          bank_account_id?: string | null;
          notes?: string | null;
          updated_at?: string;
        };
      };
      penalty_configurations: {
        Row: {
          id: string;
          building_id: string;
          name: string;
          penalty_type: "late_fee" | "nsf_fee" | "admin_fee";
          calculation_method: "fixed" | "percentage" | "tiered";
          fixed_amount: number | null;
          percentage_rate: number | null;
          grace_period_days: number;
          apply_to_fees_only: boolean;
          max_penalty_amount: number | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          name: string;
          penalty_type?: "late_fee" | "nsf_fee" | "admin_fee";
          calculation_method?: "fixed" | "percentage" | "tiered";
          fixed_amount?: number | null;
          percentage_rate?: number | null;
          grace_period_days?: number;
          apply_to_fees_only?: boolean;
          max_penalty_amount?: number | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          penalty_type?: "late_fee" | "nsf_fee" | "admin_fee";
          calculation_method?: "fixed" | "percentage" | "tiered";
          fixed_amount?: number | null;
          percentage_rate?: number | null;
          grace_period_days?: number;
          apply_to_fees_only?: boolean;
          max_penalty_amount?: number | null;
          is_active?: boolean;
          updated_at?: string;
        };
      };
      budgets: {
        Row: {
          id: string;
          building_id: string;
          fiscal_year: number;
          name: string;
          description: string | null;
          total_budgeted: number;
          total_actual: number;
          status: "draft" | "active" | "closed";
          fund_type: "operating" | "reserve";
          billing_activated: boolean;
          version: number;
          is_active: boolean;
          adopted_date: string | null;
          accounting_method: "restricted" | "unrestricted";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          fiscal_year: number;
          name: string;
          description?: string | null;
          total_budgeted?: number;
          total_actual?: number;
          status?: "draft" | "active" | "closed";
          fund_type?: "operating" | "reserve";
          billing_activated?: boolean;
          version?: number;
          is_active?: boolean;
          adopted_date?: string | null;
          accounting_method?: "restricted" | "unrestricted";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          fiscal_year?: number;
          name?: string;
          description?: string | null;
          total_budgeted?: number;
          total_actual?: number;
          status?: "draft" | "active" | "closed";
          fund_type?: "operating" | "reserve";
          billing_activated?: boolean;
          version?: number;
          is_active?: boolean;
          adopted_date?: string | null;
          accounting_method?: "restricted" | "unrestricted";
          updated_at?: string;
        };
      };
      budget_lines: {
        Row: {
          id: string;
          budget_id: string;
          account_id: string;
          budgeted_amount: number;
          actual_amount: number;
          fund_type: "operating" | "reserve";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          budget_id: string;
          account_id: string;
          budgeted_amount?: number;
          actual_amount?: number;
          fund_type?: "operating" | "reserve";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          account_id?: string;
          budgeted_amount?: number;
          actual_amount?: number;
          fund_type?: "operating" | "reserve";
          updated_at?: string;
        };
      };
      // Phase 3: Operations Tables
      calendar_events: {
        Row: {
          id: string;
          building_id: string;
          title: string;
          description: string | null;
          event_type: "maintenance" | "inspection" | "meeting" | "reservation" | "reminder" | "deadline" | "other";
          priority: "low" | "medium" | "high" | "urgent";
          start_date: string;
          end_date: string | null;
          all_day: boolean;
          is_recurring: boolean;
          recurrence_pattern: string | null;
          recurrence_end_date: string | null;
          unit_id: string | null;
          vendor_id: string | null;
          work_order_id: string | null;
          related_request_id: string | null;
          location: string | null;
          attendees: unknown;
          reminder_minutes: number[] | null;
          status: "scheduled" | "in_progress" | "completed" | "cancelled";
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          title: string;
          description?: string | null;
          event_type?: "maintenance" | "inspection" | "meeting" | "reservation" | "reminder" | "deadline" | "other";
          priority?: "low" | "medium" | "high" | "urgent";
          start_date: string;
          end_date?: string | null;
          all_day?: boolean;
          is_recurring?: boolean;
          recurrence_pattern?: string | null;
          recurrence_end_date?: string | null;
          unit_id?: string | null;
          vendor_id?: string | null;
          work_order_id?: string | null;
          related_request_id?: string | null;
          location?: string | null;
          attendees?: unknown;
          reminder_minutes?: number[] | null;
          status?: "scheduled" | "in_progress" | "completed" | "cancelled";
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          event_type?: "maintenance" | "inspection" | "meeting" | "reservation" | "reminder" | "deadline" | "other";
          priority?: "low" | "medium" | "high" | "urgent";
          start_date?: string;
          end_date?: string | null;
          all_day?: boolean;
          is_recurring?: boolean;
          recurrence_pattern?: string | null;
          recurrence_end_date?: string | null;
          unit_id?: string | null;
          vendor_id?: string | null;
          work_order_id?: string | null;
          related_request_id?: string | null;
          location?: string | null;
          attendees?: unknown;
          reminder_minutes?: number[] | null;
          status?: "scheduled" | "in_progress" | "completed" | "cancelled";
          updated_at?: string;
        };
      };
      equipment: {
        Row: {
          id: string;
          building_id: string;
          name: string;
          description: string | null;
          category: "elevator" | "hvac" | "plumbing" | "electrical" | "fire_safety" | "security" | "generator" | "pump" | "boiler" | "garage_door" | "intercom" | "other";
          location: string | null;
          unit_id: string | null;
          vendor_id: string | null;
          model_number: string | null;
          serial_number: string | null;
          manufacturer: string | null;
          installation_date: string | null;
          warranty_expiry: string | null;
          expected_lifespan_years: number | null;
          maintenance_frequency_months: number | null;
          last_maintenance_date: string | null;
          next_maintenance_date: string | null;
          status: "active" | "inactive" | "under_repair" | "replaced";
          manual_url: string | null;
          warranty_document_url: string | null;
          purchase_cost: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          name: string;
          description?: string | null;
          category?: "elevator" | "hvac" | "plumbing" | "electrical" | "fire_safety" | "security" | "generator" | "pump" | "boiler" | "garage_door" | "intercom" | "other";
          location?: string | null;
          unit_id?: string | null;
          vendor_id?: string | null;
          model_number?: string | null;
          serial_number?: string | null;
          manufacturer?: string | null;
          installation_date?: string | null;
          warranty_expiry?: string | null;
          expected_lifespan_years?: number | null;
          maintenance_frequency_months?: number | null;
          last_maintenance_date?: string | null;
          next_maintenance_date?: string | null;
          status?: "active" | "inactive" | "under_repair" | "replaced";
          manual_url?: string | null;
          warranty_document_url?: string | null;
          purchase_cost?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          category?: "elevator" | "hvac" | "plumbing" | "electrical" | "fire_safety" | "security" | "generator" | "pump" | "boiler" | "garage_door" | "intercom" | "other";
          location?: string | null;
          unit_id?: string | null;
          vendor_id?: string | null;
          model_number?: string | null;
          serial_number?: string | null;
          manufacturer?: string | null;
          installation_date?: string | null;
          warranty_expiry?: string | null;
          expected_lifespan_years?: number | null;
          maintenance_frequency_months?: number | null;
          last_maintenance_date?: string | null;
          next_maintenance_date?: string | null;
          status?: "active" | "inactive" | "under_repair" | "replaced";
          manual_url?: string | null;
          warranty_document_url?: string | null;
          purchase_cost?: number | null;
          updated_at?: string;
        };
      };
      maintenance_logs: {
        Row: {
          id: string;
          building_id: string;
          equipment_id: string;
          maintenance_type: "preventive" | "corrective" | "inspection" | "repair" | "replacement";
          description: string;
          maintenance_date: string;
          duration_hours: number | null;
          vendor_id: string | null;
          technician_name: string | null;
          labor_cost: number | null;
          parts_cost: number | null;
          total_cost: number | null;
          parts_used: string | null;
          findings: string | null;
          recommendations: string | null;
          next_maintenance_date: string | null;
          invoice_url: string | null;
          photos: unknown;
          work_order_id: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          equipment_id: string;
          maintenance_type: "preventive" | "corrective" | "inspection" | "repair" | "replacement";
          description: string;
          maintenance_date: string;
          duration_hours?: number | null;
          vendor_id?: string | null;
          technician_name?: string | null;
          labor_cost?: number | null;
          parts_cost?: number | null;
          total_cost?: number | null;
          parts_used?: string | null;
          findings?: string | null;
          recommendations?: string | null;
          next_maintenance_date?: string | null;
          invoice_url?: string | null;
          photos?: unknown;
          work_order_id?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          maintenance_type?: "preventive" | "corrective" | "inspection" | "repair" | "replacement";
          description?: string;
          maintenance_date?: string;
          duration_hours?: number | null;
          vendor_id?: string | null;
          technician_name?: string | null;
          labor_cost?: number | null;
          parts_cost?: number | null;
          total_cost?: number | null;
          parts_used?: string | null;
          findings?: string | null;
          recommendations?: string | null;
          next_maintenance_date?: string | null;
          invoice_url?: string | null;
          photos?: unknown;
          work_order_id?: string | null;
          updated_at?: string;
        };
      };
      // Phase 4: Communication & Board Tables
      announcements: {
        Row: {
          id: string;
          building_id: string;
          title: string;
          content: string;
          summary: string | null;
          category: string;
          priority: string;
          is_pinned: boolean;
          is_published: boolean;
          published_at: string | null;
          expires_at: string | null;
          created_by: string | null;
          target_audience: string;
          attachment_urls: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          title: string;
          content: string;
          summary?: string | null;
          category?: string;
          priority?: string;
          is_pinned?: boolean;
          is_published?: boolean;
          published_at?: string | null;
          expires_at?: string | null;
          created_by?: string | null;
          target_audience?: string;
          attachment_urls?: string[] | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          content?: string;
          summary?: string | null;
          category?: string;
          priority?: string;
          is_pinned?: boolean;
          is_published?: boolean;
          published_at?: string | null;
          expires_at?: string | null;
          target_audience?: string;
          attachment_urls?: string[] | null;
          updated_at?: string;
        };
      };
      meetings: {
        Row: {
          id: string;
          building_id: string;
          title: string;
          meeting_type: string;
          description: string | null;
          scheduled_date: string;
          start_time: string | null;
          end_time: string | null;
          location: string | null;
          is_virtual: boolean;
          meeting_link: string | null;
          status: string;
          agenda: string | null;
          minutes: string | null;
          minutes_approved: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          title: string;
          meeting_type: string;
          description?: string | null;
          scheduled_date: string;
          start_time?: string | null;
          end_time?: string | null;
          location?: string | null;
          is_virtual?: boolean;
          meeting_link?: string | null;
          status?: string;
          agenda?: string | null;
          minutes?: string | null;
          minutes_approved?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          meeting_type?: string;
          description?: string | null;
          scheduled_date?: string;
          start_time?: string | null;
          end_time?: string | null;
          location?: string | null;
          is_virtual?: boolean;
          meeting_link?: string | null;
          status?: string;
          agenda?: string | null;
          minutes?: string | null;
          minutes_approved?: boolean;
          updated_at?: string;
        };
      };
      meeting_attendees: {
        Row: {
          id: string;
          meeting_id: string;
          user_id: string | null;
          attendee_name: string;
          attendee_email: string | null;
          attendee_type: string;
          attendance_status: string;
          is_present: boolean;
          proxy_for: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          meeting_id: string;
          user_id?: string | null;
          attendee_name: string;
          attendee_email?: string | null;
          attendee_type?: string;
          attendance_status?: string;
          is_present?: boolean;
          proxy_for?: string | null;
          created_at?: string;
        };
        Update: {
          attendee_name?: string;
          attendee_email?: string | null;
          attendee_type?: string;
          attendance_status?: string;
          is_present?: boolean;
          proxy_for?: string | null;
        };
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
          category?: "wages" | "benefits" | "working_hours" | "safety" | "grievance_procedure" | "other";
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
      };
      resolutions: {
        Row: {
          id: string;
          building_id: string;
          meeting_id: string | null;
          resolution_number: string | null;
          title: string;
          description: string;
          category: string;
          proposer_id: string | null;
          proposer_name: string | null;
          status: string;
          vote_type: string;
          votes_for: number;
          votes_against: number;
          votes_abstain: number;
          total_votes: number;
          quorum_required: number | null;
          quorum_achieved: boolean;
          approved_at: string | null;
          effective_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          meeting_id?: string | null;
          resolution_number?: string | null;
          title: string;
          description: string;
          category?: string;
          proposer_id?: string | null;
          proposer_name?: string | null;
          status?: string;
          vote_type?: string;
          votes_for?: number;
          votes_against?: number;
          votes_abstain?: number;
          total_votes?: number;
          quorum_required?: number | null;
          quorum_achieved?: boolean;
          approved_at?: string | null;
          effective_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          meeting_id?: string | null;
          resolution_number?: string | null;
          title?: string;
          description?: string;
          category?: string;
          proposer_id?: string | null;
          proposer_name?: string | null;
          status?: string;
          vote_type?: string;
          votes_for?: number;
          votes_against?: number;
          votes_abstain?: number;
          total_votes?: number;
          quorum_required?: number | null;
          quorum_achieved?: boolean;
          approved_at?: string | null;
          effective_date?: string | null;
          updated_at?: string;
        };
      };
      board_members: {
        Row: {
          id: string;
          building_id: string;
          user_id: string | null;
          co_owner_id: string | null;
          first_name: string;
          last_name: string;
          email: string | null;
          phone: string | null;
          position: string | null;
          term_start: string;
          term_end: string | null;
          is_active: boolean;
          bio: string | null;
          photo_url: string | null;
          responsibilities: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          user_id?: string | null;
          co_owner_id?: string | null;
          first_name: string;
          last_name: string;
          email?: string | null;
          phone?: string | null;
          position?: string | null;
          term_start: string;
          term_end?: string | null;
          is_active?: boolean;
          bio?: string | null;
          photo_url?: string | null;
          responsibilities?: string[] | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string | null;
          co_owner_id?: string | null;
          first_name?: string;
          last_name?: string;
          email?: string | null;
          phone?: string | null;
          position?: string | null;
          term_start?: string;
          term_end?: string | null;
          is_active?: boolean;
          bio?: string | null;
          photo_url?: string | null;
          responsibilities?: string[] | null;
          updated_at?: string;
        };
      };
      committees: {
        Row: {
          id: string;
          building_id: string;
          name: string;
          description: string | null;
          committee_type: string;
          chair_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          name: string;
          description?: string | null;
          committee_type?: string;
          chair_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          committee_type?: string;
          chair_id?: string | null;
          updated_at?: string;
        };
      };
      // Phase 5: Administration
      building_settings: {
        Row: {
          id: string;
          building_id: string;
          email_notifications_enabled: boolean;
          sms_notifications_enabled: boolean;
          announcement_email_frequency: string;
          default_payment_terms: number;
          late_fee_percentage: number;
          late_fee_grace_period: number;
          bank_account_for_payments: unknown;
          maintenance_request_auto_assign: boolean;
          default_vendor_for_category: unknown;
          document_retention_years: number;
          auto_archive_documents: boolean;
          custom_fields: unknown;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          email_notifications_enabled?: boolean;
          sms_notifications_enabled?: boolean;
          announcement_email_frequency?: string;
          default_payment_terms?: number;
          late_fee_percentage?: number;
          late_fee_grace_period?: number;
          bank_account_for_payments?: unknown;
          maintenance_request_auto_assign?: boolean;
          default_vendor_for_category?: unknown;
          document_retention_years?: number;
          auto_archive_documents?: boolean;
          custom_fields?: unknown;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          email_notifications_enabled?: boolean;
          sms_notifications_enabled?: boolean;
          announcement_email_frequency?: string;
          default_payment_terms?: number;
          late_fee_percentage?: number;
          late_fee_grace_period?: number;
          bank_account_for_payments?: unknown;
          maintenance_request_auto_assign?: boolean;
          default_vendor_for_category?: unknown;
          document_retention_years?: number;
          auto_archive_documents?: boolean;
          custom_fields?: unknown;
          updated_at?: string;
        };
      };
      audit_logs: {
        Row: {
          id: string;
          building_id: string | null;
          user_id: string | null;
          user_email: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          entity_name: string | null;
          old_values: unknown;
          new_values: unknown;
          ip_address: unknown;
          user_agent: string | null;
          metadata: unknown;
          created_at: string;
        };
        Insert: {
          id?: string;
          building_id?: string | null;
          user_id?: string | null;
          user_email?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          entity_name?: string | null;
          old_values?: unknown;
          new_values?: unknown;
          ip_address?: unknown;
          user_agent?: string | null;
          metadata?: unknown;
          created_at?: string;
        };
        Update: {
          user_email?: string | null;
          entity_name?: string | null;
          old_values?: unknown;
          new_values?: unknown;
        };
      };
      email_templates: {
        Row: {
          id: string;
          building_id: string | null;
          template_key: string;
          name: string;
          subject: string;
          body_html: string | null;
          body_text: string | null;
          variables: string[] | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id?: string | null;
          template_key: string;
          name: string;
          subject: string;
          body_html?: string | null;
          body_text?: string | null;
          variables?: string[] | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          subject?: string;
          body_html?: string | null;
          body_text?: string | null;
          variables?: string[] | null;
          is_active?: boolean;
          updated_at?: string;
        };
      };
      export_jobs: {
        Row: {
          id: string;
          building_id: string | null;
          requested_by: string | null;
          export_type: string;
          format: string;
          status: string;
          file_url: string | null;
          file_size: number | null;
          error_message: string | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          building_id?: string | null;
          requested_by?: string | null;
          export_type: string;
          format?: string;
          status?: string;
          file_url?: string | null;
          file_size?: number | null;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          status?: string;
          file_url?: string | null;
          file_size?: number | null;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
        };
      };
      user_building_roles: {
        Row: {
          id: string;
          user_id: string;
          building_id: string;
          role: string;
          is_primary: boolean;
          permissions: unknown;
          granted_by: string | null;
          granted_at: string | null;
          expires_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          building_id: string;
          role: string;
          is_primary?: boolean;
          permissions?: unknown;
          granted_by?: string | null;
          granted_at?: string | null;
          expires_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          role?: string;
          is_primary?: boolean;
          permissions?: unknown;
          granted_by?: string | null;
          granted_at?: string | null;
          expires_at?: string | null;
          updated_at?: string;
        };
      };
      // Phase 6: Advanced Features
      saved_reports: {
        Row: {
          id: string;
          building_id: string;
          name: string;
          description: string | null;
          report_type: string;
          category: string;
          config: unknown;
          query_config: unknown;
          is_shared: boolean;
          is_favorite: boolean;
          created_by: string | null;
          last_run_at: string | null;
          last_run_duration_ms: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          name: string;
          description?: string | null;
          report_type: string;
          category?: string;
          config?: unknown;
          query_config?: unknown;
          is_shared?: boolean;
          is_favorite?: boolean;
          created_by?: string | null;
          last_run_at?: string | null;
          last_run_duration_ms?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          report_type?: string;
          category?: string;
          config?: unknown;
          query_config?: unknown;
          is_shared?: boolean;
          is_favorite?: boolean;
          last_run_at?: string | null;
          last_run_duration_ms?: number | null;
          updated_at?: string;
        };
      };
      report_executions: {
        Row: {
          id: string;
          report_id: string | null;
          building_id: string;
          executed_by: string | null;
          status: string;
          parameters: unknown;
          row_count: number | null;
          file_url: string | null;
          file_format: string | null;
          started_at: string;
          completed_at: string | null;
          error_message: string | null;
          execution_time_ms: number | null;
        };
        Insert: {
          id?: string;
          report_id?: string | null;
          building_id: string;
          executed_by?: string | null;
          status?: string;
          parameters?: unknown;
          row_count?: number | null;
          file_url?: string | null;
          file_format?: string | null;
          started_at?: string;
          completed_at?: string | null;
          error_message?: string | null;
          execution_time_ms?: number | null;
        };
        Update: {
          status?: string;
          row_count?: number | null;
          file_url?: string | null;
          file_format?: string | null;
          completed_at?: string | null;
          error_message?: string | null;
          execution_time_ms?: number | null;
        };
      };
      dashboard_widgets: {
        Row: {
          id: string;
          building_id: string;
          user_id: string | null;
          widget_type: string;
          title: string;
          config: unknown;
          data_source: string;
          refresh_interval_seconds: number;
          position_x: number;
          position_y: number;
          width: number;
          height: number;
          is_visible: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          user_id?: string | null;
          widget_type: string;
          title: string;
          config?: unknown;
          data_source: string;
          refresh_interval_seconds?: number;
          position_x?: number;
          position_y?: number;
          width?: number;
          height?: number;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          config?: unknown;
          data_source?: string;
          refresh_interval_seconds?: number;
          position_x?: number;
          position_y?: number;
          width?: number;
          height?: number;
          is_visible?: boolean;
          updated_at?: string;
        };
      };
      scheduled_tasks: {
        Row: {
          id: string;
          building_id: string;
          name: string;
          description: string | null;
          task_type: string;
          cron_expression: string;
          config: unknown;
          is_active: boolean;
          last_run_at: string | null;
          next_run_at: string | null;
          last_run_status: string | null;
          last_run_output: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          name: string;
          description?: string | null;
          task_type: string;
          cron_expression: string;
          config?: unknown;
          is_active?: boolean;
          last_run_at?: string | null;
          next_run_at?: string | null;
          last_run_status?: string | null;
          last_run_output?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          task_type?: string;
          cron_expression?: string;
          config?: unknown;
          is_active?: boolean;
          last_run_at?: string | null;
          next_run_at?: string | null;
          last_run_status?: string | null;
          last_run_output?: string | null;
          updated_at?: string;
        };
      };
      task_executions: {
        Row: {
          id: string;
          task_id: string;
          status: string;
          started_at: string;
          completed_at: string | null;
          output: string | null;
          error_message: string | null;
          triggered_by: string;
        };
        Insert: {
          id?: string;
          task_id: string;
          status: string;
          started_at?: string;
          completed_at?: string | null;
          output?: string | null;
          error_message?: string | null;
          triggered_by?: string;
        };
        Update: {
          status?: string;
          completed_at?: string | null;
          output?: string | null;
          error_message?: string | null;
        };
      };
      document_templates: {
        Row: {
          id: string;
          building_id: string | null;
          template_key: string;
          name: string;
          description: string | null;
          category: string;
          content_html: string;
          content_text: string | null;
          header_html: string | null;
          footer_html: string | null;
          css_styles: string | null;
          variables: string[] | null;
          paper_size: string;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          building_id?: string | null;
          template_key: string;
          name: string;
          description?: string | null;
          category?: string;
          content_html: string;
          content_text?: string | null;
          header_html?: string | null;
          footer_html?: string | null;
          css_styles?: string | null;
          variables?: string[] | null;
          paper_size?: string;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          category?: string;
          content_html?: string;
          content_text?: string | null;
          header_html?: string | null;
          footer_html?: string | null;
          css_styles?: string | null;
          variables?: string[] | null;
          paper_size?: string;
          is_default?: boolean;
          updated_at?: string;
        };
      };
      generated_documents: {
        Row: {
          id: string;
          building_id: string;
          template_id: string | null;
          name: string;
          category: string;
          content_html: string | null;
          variables_used: unknown;
          file_url: string | null;
          file_format: string;
          generated_by: string | null;
          sent_to: string[] | null;
          sent_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          building_id: string;
          template_id?: string | null;
          name: string;
          category?: string;
          content_html?: string | null;
          variables_used?: unknown;
          file_url?: string | null;
          file_format?: string;
          generated_by?: string | null;
          sent_to?: string[] | null;
          sent_at?: string | null;
          created_at?: string;
        };
        Update: {
          file_url?: string | null;
          sent_to?: string[] | null;
          sent_at?: string | null;
        };
      };
      cross_portal_notifications: {
        Row: {
          id: string;
          type: string;
          source_portal: string;
          target_user_id: string | null;
          target_building_id: string | null;
          target_unit_id: string | null;
          title: string;
          message: string | null;
          data: unknown;
          action_url: string | null;
          priority: string;
          created_at: string;
          read_at: string | null;
        };
        Insert: {
          id?: string;
          type: string;
          source_portal: string;
          target_user_id?: string | null;
          target_building_id?: string | null;
          target_unit_id?: string | null;
          title: string;
          message?: string | null;
          data?: unknown;
          action_url?: string | null;
          priority?: string;
          created_at?: string;
          read_at?: string | null;
        };
        Update: {
          read_at?: string | null;
        };
      };
    };

    Enums: {
      unit_type: "studio" | "1_bedroom" | "2_bedroom" | "3_bedroom" | "penthouse" | "commercial" | "other";
      unit_status: "occupied_owner" | "occupied_tenant" | "vacant" | "under_renovation";
      board_role: "president" | "vice_president" | "secretary" | "treasurer" | "member";
      fee_status: "pending" | "partial" | "paid" | "overdue" | "waived";
      payment_method: "check" | "bank_transfer" | "cash" | "online" | "pre_authorized";
      request_category: "maintenance" | "complaint" | "question" | "administrative" | "rule_violation" | "emergency" | "other";
      request_priority: "low" | "medium" | "high" | "urgent";
      request_status: "new" | "in_review" | "assigned" | "in_progress" | "waiting_info" | "resolved" | "closed" | "cancelled";
      work_order_type: "repair" | "maintenance" | "inspection" | "improvement" | "project" | "emergency";
      work_order_category: "plumbing" | "electrical" | "hvac" | "elevator" | "structural" | "cosmetic" | "cleaning" | "security" | "other";
      work_order_status: "draft" | "approved" | "scheduled" | "in_progress" | "on_hold" | "completed" | "cancelled";
      document_category: "minutes" | "regulations" | "contracts" | "financial" | "insurance" | "maintenance" | "correspondence" | "legal" | "other";
      account_type: "asset" | "liability" | "equity" | "revenue" | "expense";
      account_category: "cash" | "receivable" | "inventory" | "prepaid" | "fixed_asset" | "payable" | "accrued" | "debt" | "reserve" | "condo_fees" | "other_revenue" | "penalty_revenue" | "operating" | "maintenance" | "utility" | "insurance" | "admin";
      journal_entry_type: "regular" | "adjusting" | "reversing" | "opening" | "closing";
      invoice_status: "draft" | "pending_approval" | "approved" | "partially_paid" | "paid" | "rejected" | "cancelled";
      bank_account_type: "checking" | "savings" | "investment" | "reserve";
      deposit_type: "bank_direct_debit" | "check" | "cash" | "mixed";
      investment_type: "gic" | "bond" | "term_deposit" | "mutual_fund" | "other";
      penalty_type: "late_fee" | "nsf_fee" | "admin_fee";
      calculation_method: "fixed" | "percentage" | "tiered";
      // Phase 3: Operations
      event_type: "maintenance" | "inspection" | "meeting" | "reservation" | "reminder" | "deadline" | "other";
      event_priority: "low" | "medium" | "high" | "urgent";
      equipment_category: "elevator" | "hvac" | "plumbing" | "electrical" | "fire_safety" | "security" | "generator" | "pump" | "boiler" | "garage_door" | "intercom" | "other";
      po_status: "draft" | "pending_approval" | "approved" | "sent" | "partially_received" | "received" | "cancelled" | "closed";
      damage_status: "reported" | "under_investigation" | "pending_insurance" | "approved" | "in_repair" | "completed" | "closed" | "rejected";
      damage_type: "water" | "fire" | "storm" | "vandalism" | "accident" | "structural" | "theft" | "liability" | "other";
      bid_status: "draft" | "published" | "bidding_open" | "bidding_closed" | "under_evaluation" | "awarded" | "cancelled";
      inspection_type: "annual" | "fire_safety" | "elevator" | "boiler" | "electrical" | "plumbing" | "structural" | "asbestos" | "environmental" | "security" | "insurance" | "other";
      inspection_result: "pass" | "pass_with_conditions" | "fail" | "incomplete";
      // Phase 4: Communication & Board
      announcement_category: "general" | "maintenance" | "financial" | "emergency" | "event";
      announcement_priority: "low" | "normal" | "high" | "urgent";
      meeting_type: "annual_general" | "board" | "special" | "committee";
      meeting_status: "scheduled" | "in_progress" | "completed" | "cancelled";
      assembly_type: "general" | "special" | "ratification" | "strike_vote";
      assembly_status: "scheduled" | "in_progress" | "completed" | "postponed" | "cancelled";
      grievance_status: "submitted" | "under_review" | "in_negotiation" | "resolved" | "withdrawn" | "escalated";
      grievance_priority: "low" | "medium" | "high" | "urgent";
      grievance_category: "working_conditions" | "discrimination" | "harassment" | "wages" | "benefits" | "termination" | "other";
      negotiation_status: "preparation" | "in_progress" | "stalled" | "agreement_reached" | "ratified" | "rejected";
      proposal_status: "proposed" | "under_discussion" | "accepted" | "rejected" | "compromised";
      dues_status: "pending" | "partial" | "paid" | "overdue" | "waived";
      member_dues_payment_method: "payroll_deduction" | "direct_deposit" | "cheque" | "cash";
      user_role: "admin" | "delegate" | "steward" | "member";
      resolution_status: "proposed" | "seconded" | "debated" | "voting" | "passed" | "rejected" | "tabled";
      board_position: "president" | "vice_president" | "secretary" | "treasurer" | "member";
      vote_type: "show_of_hands" | "secret_ballot" | "online" | "acclamation";
      committee_type: "ad_hoc" | "standing" | "special";
    };
  };
}

// Helper types
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type Inserts<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type Updates<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

// Entity types
export type Building = Tables<"buildings">;
export type Unit = Tables<"units">;
export type CoOwner = Tables<"co_owners">;
export type Tenant = Tables<"tenants">;
export type TenantDocument = Tables<"tenant_documents">;
export type DocumentRequirement = Tables<"document_requirements">;
export type CondoFee = Tables<"condo_fees">;
export type Payment = Tables<"payments">;
export type UnitCharge = Tables<"unit_charges">;
export type Request = Tables<"requests">;
export type WorkOrder = Tables<"work_orders">;
export type Document = Tables<"documents">;

// Enums
export type UnitType = Database["public"]["Enums"]["unit_type"];
export type UnitStatus = Database["public"]["Enums"]["unit_status"];
export type BoardRole = Database["public"]["Enums"]["board_role"];
export type FeeStatus = Database["public"]["Enums"]["fee_status"];
export type PaymentMethod = Database["public"]["Enums"]["payment_method"];
export type RequestCategory = Database["public"]["Enums"]["request_category"];
export type RequestPriority = Database["public"]["Enums"]["request_priority"];
export type RequestStatus = Database["public"]["Enums"]["request_status"];
export type WorkOrderType = Database["public"]["Enums"]["work_order_type"];
export type WorkOrderCategory = Database["public"]["Enums"]["work_order_category"];
export type WorkOrderStatus = Database["public"]["Enums"]["work_order_status"];
export type DocumentCategory = Database["public"]["Enums"]["document_category"];

// Accounting types
export type ChartOfAccount = Tables<"chart_of_accounts">;
export type JournalEntry = Tables<"journal_entries">;
export type JournalEntryLine = Tables<"journal_entry_lines">;
export type AccountType = Database["public"]["Enums"]["account_type"];
export type AccountCategory = Database["public"]["Enums"]["account_category"];
export type JournalEntryType = Database["public"]["Enums"]["journal_entry_type"];
export type InvoiceStatus = Database["public"]["Enums"]["invoice_status"];

// Phase 2: Enhanced Accounting Types
export type Budget = Tables<"budgets">;
export type BudgetLine = Tables<"budget_lines">;
export type BudgetVersion = Tables<"budget_versions">;
export type Vendor = Tables<"vendors">;
export type Invoice = Tables<"invoices">;
export type InvoiceApproval = Tables<"invoice_approvals">;
export type BankAccount = Tables<"bank_accounts">;
export type Deposit = Tables<"deposits">;
export type DepositLine = Tables<"deposit_lines">;
export type Investment = Tables<"investments">;
export type PenaltyConfiguration = Tables<"penalty_configurations">;
export type BankAccountType = Database["public"]["Enums"]["bank_account_type"];
export type DepositType = Database["public"]["Enums"]["deposit_type"];
export type InvestmentType = Database["public"]["Enums"]["investment_type"];
export type PenaltyType = Database["public"]["Enums"]["penalty_type"];
export type CalculationMethod = Database["public"]["Enums"]["calculation_method"];

// Phase 3: Operations Types
export type CalendarEvent = Tables<"calendar_events">;
export type Equipment = Tables<"equipment">;
export type MaintenanceLog = Tables<"maintenance_logs">;
export type EventType = Database["public"]["Enums"]["event_type"];
export type EventPriority = Database["public"]["Enums"]["event_priority"];
export type EquipmentCategory = Database["public"]["Enums"]["equipment_category"];

// Phase 4: Communication & Board Types
export type Announcement = Tables<"announcements">;
export type Meeting = Tables<"meetings">;
export type MeetingAttendee = Tables<"meeting_attendees">;
export type Resolution = Tables<"resolutions">;
export type BoardMember = Tables<"board_members">;
export type Committee = Tables<"committees">;

// Phase 5: Administration Types
export type BuildingSettings = Tables<"building_settings">;
export type AuditLog = Tables<"audit_logs">;
export type EmailTemplate = Tables<"email_templates">;
export type ExportJob = Tables<"export_jobs">;
export type UserBuildingRole = Tables<"user_building_roles">;
export type AnnouncementCategory = Database["public"]["Enums"]["announcement_category"];
export type AnnouncementPriority = Database["public"]["Enums"]["announcement_priority"];
export type MeetingType = Database["public"]["Enums"]["meeting_type"];
export type MeetingStatus = Database["public"]["Enums"]["meeting_status"];
export type Assembly = Tables<"assemblies">;
export type AssemblyAttendance = Tables<"assembly_attendance">;
export type AssemblyType = Database["public"]["Enums"]["assembly_type"];
export type AssemblyStatus = Database["public"]["Enums"]["assembly_status"];
export type Grievance = Tables<"grievances">;
export type GrievanceComment = Tables<"grievance_comments">;
export type GrievanceStatus = Database["public"]["Enums"]["grievance_status"];
export type GrievancePriority = Database["public"]["Enums"]["grievance_priority"];
export type GrievanceCategory = Database["public"]["Enums"]["grievance_category"];
export type Negotiation = Tables<"negotiations">;
export type NegotiationProposal = Tables<"negotiation_proposals">;
export type NegotiationStatus = Database["public"]["Enums"]["negotiation_status"];
export type ProposalStatus = Database["public"]["Enums"]["proposal_status"];
export type MemberDues = Tables<"member_dues">;
export type DuesStatus = Database["public"]["Enums"]["dues_status"];
export type MemberDuesPaymentMethod = Database["public"]["Enums"]["member_dues_payment_method"];
export type UserRole = Database["public"]["Enums"]["user_role"];
export type ResolutionStatus = Database["public"]["Enums"]["resolution_status"];
export type BoardPosition = Database["public"]["Enums"]["board_position"];

// Phase 6: Advanced Features Types
export type SavedReport = Tables<"saved_reports">;
export type ReportExecution = Tables<"report_executions">;
export type DashboardWidget = Tables<"dashboard_widgets">;
export type ScheduledTask = Tables<"scheduled_tasks">;
export type TaskExecution = Tables<"task_executions">;
export type DocumentTemplate = Tables<"document_templates">;
export type GeneratedDocument = Tables<"generated_documents">;
