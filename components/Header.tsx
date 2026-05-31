type HeaderProps = {
  title: string
  subtitle: string
}

export default function Header({
  title,
  subtitle
}: HeaderProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 text-3xl shadow-lg">
        🧠
      </div>

      <div>
        <h1 className="text-4xl font-bold tracking-tight">
          {title}
        </h1>

        <p className="mt-1 text-slate-400">
          {subtitle}
        </p>
      </div>
    </div>
  )
}