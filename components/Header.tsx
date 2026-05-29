type HeaderProps = {
  title: string
  subtitle: string
}

function Header({ title, subtitle }: HeaderProps) {
  return (
    <div>
      <h1 className="text-3xl font-bold">
        {title}
      </h1>

      <p className="mt-2 text-slate-400">
        {subtitle}
      </p>
    </div>
  )
}

export default Header