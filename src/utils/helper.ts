export const countSMS = (message: string): number => {
    const hasUnicode = (s: string): boolean => {
        for (let i = 0; i < s.length; i++) {
            if(s.charCodeAt(i) > 127) {
                return true;
            }
        }
        return false;
    };
    const length = message.length;
    if (length === 0) return 0;
    let maxChars: number;
    if (hasUnicode(message)) {
        if (length <= 70) {
            maxChars = 70;
        } else {
            maxChars = 67;
        }
    } else {
        if (length <= 160) {
            maxChars = 160;
        } else {
            maxChars = 153;
        }
    }
    const smsCount = Math.floor((length + maxChars -1)/maxChars);
    return smsCount;
}