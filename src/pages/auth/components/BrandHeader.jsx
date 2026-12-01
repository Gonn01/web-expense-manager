export default function BrandHeader({ title, subtitle }) {
    return (
        <div className="mb-8 flex flex-col items-center">
            <img src="/logo.png" alt="" className="mb-4 size-16" />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{title}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">{subtitle}</p>
        </div>
    );
}
