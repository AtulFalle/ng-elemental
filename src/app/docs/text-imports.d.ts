// Block templates are imported as text (`with { loader: 'text' }`) so the docs show the file that ships.
declare module '*.html' {
  const content: string;
  export default content;
}
