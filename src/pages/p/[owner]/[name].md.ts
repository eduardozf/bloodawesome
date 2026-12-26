import { projects, type Project } from "../../../lib/projects"
import { project, text } from "../../../lib/markdown"
export const getStaticPaths = () => projects.map(p => ({ params: { owner: p.owner, name: p.name }, props: { p } }))
export const GET = ({ props }: { props: { p: Project } }) => text(project(props.p))
