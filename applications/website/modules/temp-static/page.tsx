/** Keep the temporary HTML prototypes isolated from the application's styles. */
export default function TempStaticPage() {
  return <iframe
    title="Voyzu website"
    src="/@voyzu/website/temp-static/voyzu_homepage/code.html"
    style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0 }}
  />;
}
