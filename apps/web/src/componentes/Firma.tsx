import { useT } from '@/i18n'
export function Firma() {
  const tr = useT()
  return (
    <footer>
      <div className="wrap">
        <div>
          <p className="mono mono-ink" style={{ margin: 0 }}>Una app de EDUmind® · por Luis Vilela Acuña</p>
          <p className="tm">
            Software libre bajo <a href="https://github.com/edumind-es/edumind-hilo/blob/main/LICENSE-AGPL-3.0-or-later.txt">AGPL-3.0-or-later</a> o{' '}
            <a href="https://github.com/edumind-es/edumind-hilo/blob/main/LICENSE-EUPL-1.2.txt">EUPL-1.2</a>, a elección. EDUmind® es marca registrada; puedes
            compartir gratis la app con su nombre y su logo. {tr("Los datos del alumnado se guardan en este dispositivo y la app no los envía a ningún servidor. El QR de la sesión con tablets y el enlace de la prueba llevan la lista del grupo (nombres y códigos) sin cifrar, legible para quien los tenga. La copia exportada con contraseña va cifrada.")}
          </p>
        </div>
        <p className="mono" style={{ margin: 0 }}>
          <a href="https://github.com/edumind-es/edumind-hilo">{tr("Código fuente")}</a> · v{__VERSION__} · <a href="https://github.com/edumind-es/edumind-hilo/blob/main/CREDITS.md">{tr("Créditos")}</a> · <a href="https://edumind.es/es/legal">{tr("Legal")}</a>
        </p>
      </div>
      <div className="worlds-bar" aria-hidden="true"><i /><i /><i /><i /><i /></div>
    </footer>
  )
}
