export const formatProspectListIds = (ids: Array<string | number>): string => {
    if (!ids || ids.length === 0) {
        return "[]";
    }

    const normalizedIds = ids
        .map((id) => String(id).trim())
        .filter((id) => id.length > 0)
        .map((id) => `'${id}'`);

    return `[${normalizedIds.join(", ")}]`;
};

export const parseProspectListIds = (input?: string | Array<string | number>): string[] => {
    if (!input) {
        return [];
    }

    if (Array.isArray(input)) {
        return input.map((id) => String(id).trim()).filter((id) => id.length > 0);
    }

    const trimmed = input.trim();
    if (trimmed.length === 0 || trimmed === "[]") {
        return [];
    }

    try {
        const jsonReady = trimmed.replace(/'/g, '"');
        const parsed = JSON.parse(jsonReady);
        if (Array.isArray(parsed)) {
            return parsed.map((id) => String(id).trim()).filter((id) => id.length > 0);
        }
    } catch (error) {
        // fallback to manual parsing below
    }

    return trimmed
        .replace(/^\[/, "")
        .replace(/\]$/, "")
        .split(",")
        .map((segment) => segment.trim().replace(/^'+|'+$/g, "").replace(/^"+|"+$/g, ""))
        .filter((id) => id.length > 0);
};
