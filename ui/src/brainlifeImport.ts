/**
 * Where "Send to brainlife" takes the user: a brainlife.io page that imports this ezBIDS session into a project
 * they pick. Deployments set it with BRAINLIFE_IMPORT_URL (runtime, ui/docker-entrypoint.sh) or
 * VITE_BRAINLIFE_IMPORT_URL (build time); `{session}` is replaced by the session id, and `&pipeline=<name>` is added
 * when a pipeline is requested (#278).
 */
export const DEFAULT_BRAINLIFE_IMPORT_URL = 'https://brainlife.io/projects#ezbids={session}';

export function brainlifeImportUrl(sessionId: string, pipeline?: string, template?: string): string {
    let t = (template ?? '').trim();
    if (!t.includes('{session}')) t = DEFAULT_BRAINLIFE_IMPORT_URL;
    const url = t.replace('{session}', encodeURIComponent(sessionId));
    return pipeline ? `${url}&pipeline=${encodeURIComponent(pipeline)}` : url;
}
