export default function SessionNoticeText({ lines }) {
    return lines.map((line) => (
        <span key={line} className="block mt-2">
            {line}
        </span>
    ));
}
