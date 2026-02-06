 export const ALL_PERMISSIONS = {
  CAMPAIGN: {
    GET_PAGINATE: {
      method: "GET",
      apiPath: "/api/v1/campaign",
      module: "CAMPAIGN",
    },
    CREATE: {
      method: "POST",
      apiPath: "/api/v1/campaign",
      module: "CAMPAIGN",
    },
    UPLOAD: {
      method: "POST",
      apiPath: "/api/v1/campaign/upload",
      module: "CAMPAIGN",
    },
    SENDONE: {
      method: "POST",
      apiPath: "/api/v1/campaign/send-one",
      module: "CAMPAIGN",
    },
    CHECKBALANCE: {
      method: "POST",
      apiPath: "/api/v1/check-balance",
      module: "CAMPAIGN",
    },
    UPDATE: {
      method: "PATCH",
      apiPath: "/api/v1/campaign/:id",
      module: "CAMPAIGN",
    },
    DELETE: {
      method: "DELETE",
      apiPath: "/api/v1/campaign/:id",
      module: "CAMPAIGN",
    },
  },
  INBOX: {
    GET_PAGINATE: { method: "GET", apiPath: "/api/v1/inbox", module: "INBOX" },
    CREATE: { method: "POST", apiPath: "/api/v1/inbox", module: "INBOX" },
    UPDATE: { method: "PATCH", apiPath: "/api/v1/inbox/:id", module: "INBOX" },
    DELETE: { method: "DELETE", apiPath: "/api/v1/inbox/:id", module: "INBOX" },
  },
  PERMISSIONS: {
    GET_PAGINATE: {
      method: "GET",
      apiPath: "/api/v1/permissions",
      module: "PERMISSIONS",
    },
    CREATE: {
      method: "POST",
      apiPath: "/api/v1/permissions",
      module: "PERMISSIONS",
    },
    UPDATE: {
      method: "PATCH",
      apiPath: "/api/v1/permissions/:id",
      module: "PERMISSIONS",
    },
    DELETE: {
      method: "DELETE",
      apiPath: "/api/v1/permissions/:id",
      module: "PERMISSIONS",
    },
  },
  SENDERS: {
    GET_PAGINATE: {
      method: "GET",
      apiPath: "/api/v1/senders",
      module: "SENDERS",
    },
    CREATE: { method: "POST", apiPath: "/api/v1/senders", module: "SENDERS" },
    UPDATE: {
      method: "PATCH",
      apiPath: "/api/v1/senders/:id",
      module: "SENDERS",
    },
    DELETE: {
      method: "DELETE",
      apiPath: "/api/v1/senders/:id",
      module: "SENDERS",
    },
  },
  SMS: {
    GET_PAGINATE: { method: "GET", apiPath: "/api/v1/sms", module: "SMS" },
    CREATE: { method: "POST", apiPath: "/api/v1/sms", module: "SMS" },
    UPDATE: { method: "PATCH", apiPath: "/api/v1/sms/:id", module: "SMS" },
    DELETE: { method: "DELETE", apiPath: "/api/v1/sms/:id", module: "SMS" },
  },
  ROLES: {
    GET_PAGINATE: { method: "GET", apiPath: "/api/v1/roles", module: "ROLES" },
    CREATE: { method: "POST", apiPath: "/api/v1/roles", module: "ROLES" },
    UPDATE: { method: "PATCH", apiPath: "/api/v1/roles/:id", module: "ROLES" },
    DELETE: { method: "DELETE", apiPath: "/api/v1/roles/:id", module: "ROLES" },
  },
  USERS: {
    GET_PAGINATE: { method: "GET", apiPath: "/api/v1/users", module: "USERS" },
    CREATE: { method: "POST", apiPath: "/api/v1/users", module: "USERS" },
    UPDATE: { method: "PATCH", apiPath: "/api/v1/users/:id", module: "USERS" },
    DELETE: { method: "DELETE", apiPath: "/api/v1/users/:id", module: "USERS" },
  },
};

export const ALL_MODULES = {
  AUTH: "AUTH",
  CAMPAIGN: "CAMPAIGN",
  SENDERS: "SENDERS",
  PERMISSIONS: "PERMISSIONS",
  INBOX: "INBOX",
  ROLES: "ROLES",
  USERS: "USERS",
  SMS: "SMS",
};
