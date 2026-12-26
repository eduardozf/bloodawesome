import { categories } from "../../lib/projects"
import { category, text } from "../../lib/markdown"
export const getStaticPaths = () => categories.map(([id, name]) => ({ params: { category: id }, props: { name } }))
export const GET = ({ params, props }: { params: { category: string }; props: { name: string } }) => text(category(params.category, props.name))
