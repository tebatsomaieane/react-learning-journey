// ============================================================================
// CodeBlock.jsx
// ----------------------------------------------------------------------------
// Renders a labelled code sample. The tricky part is indentation: template
// literals in JSX inherit the indentation of the surrounding source, which
// would leave ugly leading spaces in the output. `dedent()` removes the
// *common* leading whitespace so examples can stay readable in source files
// while rendering flush-left in the browser.
// ============================================================================

function dedent(value = "") {
  const lines = value.replace(/\t/g, "  ").split("\n");

  // Drop blank first/last lines created by the template literal.
  while (lines.length && lines[0].trim() === "") lines.shift();
  while (lines.length && lines[lines.length - 1].trim() === "") lines.pop();

  // Find the smallest indentation among non-blank lines.
  const widths = lines
    .filter((line) => line.trim() !== "")
    .map((line) => line.match(/^ */)[0].length);
  const minWidth = widths.length ? Math.min(...widths) : 0;

  return lines.map((line) => line.slice(minWidth)).join("\n");
}

export default function CodeBlock({ code, label = "Example" }) {
  return (
    <figure className="code-block">
      <figcaption className="code-block__label">{label}</figcaption>
      <pre>
        <code>{dedent(code)}</code>
      </pre>
    </figure>
  );
}
