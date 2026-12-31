import { $cms } from "./axios";

function createAppAuthCode({ client_id, redirect_uri, code_challenge, code_challenge_method = "S256" } = {}) {
    return $cms().post("/api/cms/user/account/app-auth/code", {
        client_id,
        redirect_uri,
        code_challenge,
        code_challenge_method,
    });
}

export { createAppAuthCode };
