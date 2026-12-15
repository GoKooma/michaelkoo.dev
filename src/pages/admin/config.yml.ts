/*
 * /admin/config.yml for Sveltia CMS, from src/cms/config.yml.
 *
 * Netlify sets CONTEXT and HEAD (the branch being built). On a deploy preview or branch deploy the
 * config names that branch, so the editor reads and commits to the pull request's branch and every
 * save rebuilds the preview. On the live site it names no branch, so Sveltia uses the default (main).
 */
import config from '../../cms/config.yml?raw'

const preview = ['deploy-preview', 'branch-deploy'].includes(process.env.CONTEXT ?? '')
const branch = preview ? process.env.HEAD : undefined

export function GET() {
  const body = branch
    ? config.replace(/^backend:\n/m, `backend:\n  branch: ${JSON.stringify(branch)}\n`)
    : config
  return new Response(body, { headers: { 'Content-Type': 'text/yaml; charset=utf-8' } })
}
