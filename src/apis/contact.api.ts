import http from "../utils/http";
import {
  ContactList,
  ContactSearchConfig,
  ContactCreateRequest,
  ContactUpdateRequest,
  ContactImportResponse,
  Contact,
  ProspectFilterSaveRequest,
} from "../types";

const ContactURL = '/contact';

export const ContactAPI = {
  // Search/List contacts with filters
  searchContacts: async (params: ContactSearchConfig = {}): Promise<{ data: ContactList }> => {
    const searchParams = new URLSearchParams();
    
    // Add search parameters
    if (params.name) searchParams.append('name', params.name);
    if (params.phone) searchParams.append('phone', params.phone);
    if (params.carrier) searchParams.append('carrier', params.carrier);
    if (params.house_address) searchParams.append('house_address', params.house_address);
    if (params.floor) searchParams.append('floor', params.floor);
    if (params.building) searchParams.append('building', params.building);
    if (params.created_at) searchParams.append('created_at', params.created_at);
    if (params.updated_at) searchParams.append('updated_at', params.updated_at);
    if (params.user_id) searchParams.append('user_id', params.user_id);
    
    // Add pagination parameters
    searchParams.append('current', String(params.current || 1));
    searchParams.append('page_size', String(params.page_size || 10));
    
    return http.get(`${ContactURL}/search/?${searchParams.toString()}`);
  },

  // Create new contact
  createContact: async (data: ContactCreateRequest): Promise<{ data: { message: string; data: Contact } }> => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('phone', data.phone);
    formData.append('floor', data.floor);
    formData.append('building', data.building);
    if (data.house_address) {
      formData.append('house_address', data.house_address);
    }
    
    return http.post(`${ContactURL}/create/`, formData);
  },

  // Update contact
  updateContact: async (id: string, data: ContactUpdateRequest): Promise<{ data: { message: string; data: Contact } }> => {
    const formData = new FormData();
    if (data.name) formData.append('name', data.name);
    if (data.phone) formData.append('phone', data.phone);
    if (data.floor) formData.append('floor', data.floor);
    if (data.building) formData.append('building', data.building);
    if (data.house_address) formData.append('house_address', data.house_address);
    
    return http.post(`${ContactURL}/${id}/update/`, formData);
  },

  // Delete contact
  deleteContact: async (id: string): Promise<{ data: { message: string } }> => {
    return http.delete(`${ContactURL}/${id}/delete/`);
  },

  // Import contacts from file
  importContacts: async (file: File): Promise<{ data: ContactImportResponse }> => {
    const formData = new FormData();
    formData.append('file', file);
    
    return http.post(`${ContactURL}/import/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  exportContacts: async (params: ContactSearchConfig = {}): Promise<Blob> => {
    const searchParams = new URLSearchParams();
    
    // Add search parameters for export
    if (params.name) searchParams.append('name', params.name);
    if (params.phone) searchParams.append('phone', params.phone);
    if (params.carrier) searchParams.append('carrier', params.carrier);
    if (params.house_address) searchParams.append('house_address', params.house_address);
    if (params.floor) searchParams.append('floor', params.floor);
    if (params.building) searchParams.append('building', params.building);
    if (params.user_id) searchParams.append('user_id', params.user_id);
    
    const response = await http.get(`${ContactURL}/export/?${searchParams.toString()}`, {
      responseType: 'blob',
    });
    
    return response.data;
  },
  contact_bulksearch: (prospectlistId: string, params: { current?: number; page_size?: number; per_page?: number } = {}) => {
    if (!prospectlistId) {
      return Promise.resolve({ data: { message: "", pagination: { total: 0, per_page: 0, current_page: 0, total_pages: 0, has_next: false, has_previous: false }, result: [] } } as any);
    }

    const searchParams = new URLSearchParams();
  searchParams.append("id", String(prospectlistId));
    if (typeof params.current !== "undefined") searchParams.append("page", String(params.current));
    // append both page_size and per_page for backend compatibility
    if (typeof params.page_size !== "undefined") {
      searchParams.append("page_size", String(params.page_size));
      if (typeof params.per_page === "undefined") {
        searchParams.append("per_page", String(params.page_size));
      }
    }
    if (typeof params.per_page !== "undefined") searchParams.append("per_page", String(params.per_page));

    return http.get<{ message: string; pagination?: any; result: Contact[] }>(
      `${ContactURL}/bulksearch/?${searchParams.toString()}`,
    );
  },
  save_prospect_filter: (data: ProspectFilterSaveRequest) => {
    return http.post(`${ContactURL}/filtersave/`, data);
  }
};
export default ContactAPI;