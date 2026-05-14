import { cookies } from "next/headers";

export const checkCookie = async (): Promise<boolean> => {
    const cookieStore = await cookies();
    
    const jwt = cookieStore.get("jwt");

    if (jwt) {
        return true
    } 
      
    return false
}