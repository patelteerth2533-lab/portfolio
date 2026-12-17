/** Sets the page title and meta description for the current route. */
export function setPageMeta(title: string, description?: string) {
  document.title = title;
  if (description) {
    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.name = "description";
      document.head.appendChild(tag);
    }
    tag.content = description;
  }
}
