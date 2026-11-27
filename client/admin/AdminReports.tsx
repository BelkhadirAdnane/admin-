interface GalerieImage {
  name: string;
  path: string;
  createdAt: string | null;
  url: string;
}

function GalerieImages() {
  const [images, setImages] = useState<GalerieImage[]>([]);
  const [bucket, setBucket] = useState("photos-controles");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch("/api/admin/images", {
      credentials: "same-origin",
      cache: "no-store",
    })
      .then(async (response) => {
        const result = (await response.json()) as {
          bucket?: string;
          images?: GalerieImage[];
          error?: string;
        };

        if (!response.ok) {
          throw new Error(
            result.error ?? "Les images ne sont pas disponibles."
          );
        }

        if (active) {
          setBucket(result.bucket ?? "photos-controles");
          setImages(result.images ?? []);
        }
      })
      .catch((reason) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : "Les images ne sont pas disponibles."
          );
        }
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card-paper mt-6 overflow-hidden">
      <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Galerie des images
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Images stockées dans le bucket {bucket}
          </p>
        </div>

        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
          {images.length} image{images.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className="p-5">
        {loading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-stone-500">
            <RefreshCw className="h-4 w-4 animate-spin" />
            Chargement des images...
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : images.length === 0 ? (
          <div className="rounded-lg border border-dashed border-stone-300 py-10 text-center">
            <p className="text-sm font-medium text-stone-700">
              Aucune image disponible
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Les images apparaîtront ici lorsqu’elles seront disponibles.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((image) => (
              <a
                key={image.path}
                href={image.url}
                target="_blank"
                rel="noreferrer"
                className="group overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:shadow-md"
              >
                <div className="aspect-square overflow-hidden bg-stone-100">
                  <img
                    src={image.url}
                    alt={image.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="p-3">
                  <p className="truncate text-xs font-medium text-stone-700">
                    {image.name}
                  </p>
                  <p className="mt-1 text-[11px] text-stone-400">
                    {image.createdAt
                      ? new Date(image.createdAt).toLocaleDateString("fr-FR")
                      : "Date inconnue"}
                  </p>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
