export interface ArgosAuditLog {
    id: string;
    api_base_url: string;
    api_method: string;
    api_endpoint: string;
    api_request_body: string;
    api_request_headers: string;
    api_response_status_code: number;
    user_name: string;
    user_mail: string;
    user_login_id: string;
    server_datetime: string;
    local_datetime: string;
    updated_at: string;
    created_at: string;
}