/**
 * Explicit PostgREST column lists — avoids select('*') data over-fetching and
 * documents which fields cross the wire for sensitive tables.
 */

export const COL_GRIEVANCES =
  "id,title,description,status,priority,category,member_name,member_email,member_phone,employer_name,workplace_location,resolution_date,created_by,assigned_to,created_at,updated_at";

export const COL_GRIEVANCE_COMMENTS =
  "id,grievance_id,author_id,body,created_at";

export const COL_REQUESTS =
  "id,building_id,unit_id,submitted_by_co_owner_id,submitted_by_tenant_id,category,priority,status,subject,description,internal_notes,assigned_to,target_resolution_date,actual_resolution_date,resolution_summary,created_at,updated_at";

export const COL_TENANTS =
  "id,unit_id,first_name,last_name,email,phone,lease_start,lease_end,is_active,created_at,updated_at";

export const COL_CROSS_PORTAL_NOTIFICATIONS =
  "id,type,source_portal,target_user_id,target_building_id,target_unit_id,title,message,data,action_url,priority,created_at,read_at";

export const COL_UNITS =
  "id,building_id,unit_number,floor,unit_type,square_feet,share_percentage,parking_spots,locker_count,current_status,monthly_condo_fee,created_at,updated_at";

export const COL_BUILDINGS =
  "id,name,address,city,postal_code,construction_year,total_units,total_square_feet,syndicate_name,fiscal_year_start,fiscal_year_end,manager_id,created_at,updated_at";

export const COL_MEETINGS =
  "id,building_id,title,meeting_type,description,scheduled_date,start_time,end_time,location,is_virtual,meeting_link,status,agenda,minutes,minutes_approved,created_by,created_at,updated_at";

export const COL_MEETING_ATTENDEES =
  "id,meeting_id,user_id,attendee_name,attendee_email,attendee_type,attendance_status,is_present,proxy_for,created_at";

export const COL_NEGOTIATIONS =
  "id,title,description,status,employer_name,sector,start_date,end_date,next_meeting_date,chief_negotiator,negotiation_team,created_by,created_at,updated_at";

export const COL_NEGOTIATION_PROPOSALS =
  "id,negotiation_id,category,description,union_position,employer_response,status,created_at,updated_at";

export const COL_ASSEMBLIES =
  "id,title,description,type,scheduled_date,location,virtual_link,quorum_required,quorum_achieved,status,minutes_url,created_by,created_at,updated_at";

export const COL_ASSEMBLY_ATTENDANCE =
  "id,assembly_id,member_id,attended,proxy_for,voted,created_at";

export const COL_WORK_ORDERS =
  "id,building_id,unit_id,related_request_id,type,category,priority,status,title,description,estimated_cost,actual_cost,vendor_id,scheduled_date,completed_date,warranty_expiry,created_by,created_at,updated_at";

export const COL_ANNOUNCEMENTS =
  "id,building_id,title,content,summary,category,priority,is_pinned,is_published,published_at,expires_at,created_by,target_audience,attachment_urls,created_at,updated_at";

export const COL_CONDO_FEES =
  "id,unit_id,period_month,period_year,base_amount,special_assessment_amount,penalty_amount,penalty_type,penalty_reason,penalty_tenant_related,credit_amount,total_amount,amount_paid,balance,due_date,status,notes,created_at,updated_at";

export const COL_TENANT_DOCUMENTS =
  "id,tenant_id,document_type,file_url,file_name,file_size,validation_status,required_at,required_by,created_at,updated_at";

export const COL_DOCUMENT_REQUIREMENTS =
  "id,unit_id,document_type,required_at,required_by,created_at";

export const COL_MEMBER_DUES =
  "id,member_id,period_month,period_year,amount_due,amount_paid,payment_date,payment_method,status,created_at,updated_at";

export const COL_UNIT_CHARGES =
  "id,unit_id,building_id,vendor_name,amount,description,report_notes,invoice_document_url,source_request_id,status,payment_id,created_by,created_at,updated_at";

export const COL_GRIEVANCE_TASKS =
  "id,grievance_id,label,done,sort_order,created_at,updated_at";

export const COL_GRIEVANCE_ATTACHMENTS =
  "id,grievance_id,file_name,file_url,file_size,mime_type,created_at";

export const COL_DOCUMENTS =
  "id,building_id,category,title,description,file_url,file_type,file_size,uploaded_by,is_board_only,created_at";

export const COL_FAQS =
  'id,building_id,question_fr,question_en,answer_fr,answer_en,category,"order",created_at';

export const COL_PROTOCOLS =
  "id,building_id,title_fr,title_en,description_fr,description_en,category,steps,created_at";

export const COL_BUDGET_SUMMARIES =
  "id,building_id,fiscal_year,total_budgeted,total_actual,last_updated,source_meeting_id";

export const COL_BUDGET_UPDATES =
  "id,building_id,month,year,summary_fr,summary_en,highlights_fr,highlights_en,meeting_date,created_at";

export const COL_TECHNICAL_TODOS =
  "id,building_id,title,description,category,target_month,target_year,due_date,status,priority,created_at";

export const COL_CONTINGENCY_STUDIES =
  "id,building_id,study_date,firm_name,summary,recommended_funding,study_valid_until,status,created_at";

export const COL_PRE_AUTHORIZED_PAYMENT_METHODS =
  "id,unit_id,co_owner_id,status,last_four,bank_name,processor_token_id,void_cheque_path,signed_at,created_at,updated_at";
