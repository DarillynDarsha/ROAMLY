import { useEffect, useState } from "react";
import { Image as ImageIcon } from "lucide-react";

// Optional: paste a photo URL here for any place that still shows the wrong
// image or no image. Key format: "place name|destination name" (lowercase).
const MANUAL_IMAGES = {
  // "tirta empul temple|bali": "https://example.com/tirta-empul.jpg",
};

const normalize = (value = "") =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// Skip maps, logos, flags, diagrams and svg files
const isBadImage = (value = "") =>
  /\.svg|map|locator|logo|flag|coat_of_arms|diagram/i.test(value);

// Images already shown on the page, grouped by destination
const usedImages = new Map();

const getUsedSet = (destinationName) => {
  const key = normalize(destinationName);
  if (!usedImages.has(key)) usedImages.set(key, new Set());
  return usedImages.get(key);
};

const WIKI_API = "https://en.wikipedia.org/w/api.php";
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";

const callApi = async (endpoint, params, signal) => {
  const query = new URLSearchParams({ format: "json", origin: "*", ...params });
  const response = await fetch(`${endpoint}?${query}`, { signal });
  if (!response.ok) throw new Error("Image request failed");
  return response.json();
};

// Returns an ordered list of possible image URLs for a place
const findCandidates = async (placeName, destinationName, signal) => {
  const candidates = [];
  const expected = normalize(placeName);

  const add = (url) => {
    if (url && !isBadImage(url) && !candidates.includes(url)) {
      candidates.push(url);
    }
  };

  // 1) Exact Wikipedia page (follows redirects)
  try {
    const data = await callApi(
      WIKI_API,
      {
        action: "query",
        titles: placeName,
        redirects: "1",
        prop: "pageimages",
        piprop: "thumbnail",
        pithumbsize: "900",
      },
      signal
    );

    Object.values(data.query?.pages || {}).forEach((page) =>
      add(page.thumbnail?.source)
    );
  } catch (error) {
    if (error.name === "AbortError") throw error;
  }

  // 2) Wikipedia search, ordered by relevance with strict title matching
  try {
    const data = await callApi(
      WIKI_API,
      {
        action: "query",
        generator: "search",
        gsrsearch: `${placeName} ${destinationName}`,
        gsrnamespace: "0",
        gsrlimit: "8",
        prop: "pageimages",
        piprop: "thumbnail",
        pithumbsize: "900",
      },
      signal
    );

    const pages = Object.values(data.query?.pages || {})
      .filter((page) => page.thumbnail?.source)
      .sort((a, b) => (a.index || 99) - (b.index || 99));

    pages
      .filter((page) => {
        const title = normalize(page.title);
        return (
          title === expected ||
          title.includes(expected) ||
          (title.length >= 6 && expected.includes(title))
        );
      })
      .forEach((page) => add(page.thumbnail.source));
  } catch (error) {
    if (error.name === "AbortError") throw error;
  }

  // 3) Wikimedia Commons photo search
  try {
    const data = await callApi(
      COMMONS_API,
      {
        action: "query",
        generator: "search",
        gsrsearch: `${placeName} ${destinationName} filetype:bitmap`,
        gsrnamespace: "6",
        gsrlimit: "12",
        prop: "imageinfo",
        iiprop: "url|mime|size",
        iiurlwidth: "900",
      },
      signal
    );

    const keyword = placeName
      .split(/\s+/)
      .map(normalize)
      .find((word) => word.length >= 4);

    Object.values(data.query?.pages || {})
      .sort((a, b) => (a.index || 99) - (b.index || 99))
      .forEach((page) => {
        const info = page.imageinfo?.[0];
        if (!info || info.mime !== "image/jpeg") return;
        if (info.width < 1000 || info.width < info.height * 0.9) return;
        if (isBadImage(page.title)) return;
        if (keyword && !normalize(page.title).includes(keyword)) return;
        add(info.thumburl || info.url);
      });
  } catch (error) {
    if (error.name === "AbortError") throw error;
  }

  return candidates;
};

function PlaceImage({ placeName, destinationName }) {
  const [src, setSrc] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const used = getUsedSet(destinationName);

    setLoading(true);
    setSrc("");

    // Your own photo URL always wins
    const manualKey = `${placeName}|${destinationName}`.toLowerCase();
    if (MANUAL_IMAGES[manualKey]) {
      used.add(MANUAL_IMAGES[manualKey]);
      setSrc(MANUAL_IMAGES[manualKey]);
      setLoading(false);
      return () => controller.abort();
    }

    // v4 clears the older wrong or repeated images cached before
    const cacheKey = `roamly-place-v4-${normalize(
      `${placeName}-${destinationName}`
    )}`;

    const cached = sessionStorage.getItem(cacheKey);

    if (cached) {
      if (cached !== "no-image") {
        used.add(cached);
        setSrc(cached);
      }
      setLoading(false);
      return () => controller.abort();
    }

    const load = async () => {
      try {
        const candidates = await findCandidates(
          placeName,
          destinationName,
          controller.signal
        );

        if (controller.signal.aborted) return;

        // First image that no other place in this destination already uses
        const chosen = candidates.find((url) => !used.has(url)) || "";

        if (chosen) used.add(chosen);

        sessionStorage.setItem(cacheKey, chosen || "no-image");

        setSrc(chosen);
        setLoading(false);
      } catch (error) {
        if (error.name !== "AbortError") {
          setSrc("");
          setLoading(false);
        }
      }
    };

    load();

    return () => controller.abort();
  }, [placeName, destinationName]);

  if (loading) {
    return (
      <div className="place-image-placeholder">
        <span>Loading image...</span>
      </div>
    );
  }

  if (!src) {
    return (
      <div className="place-image-placeholder place-image-empty">
        <ImageIcon size={30} />
        <span>Photo coming soon</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${placeName}, ${destinationName}`}
      loading="lazy"
      decoding="async"
      onError={() => setSrc("")}
    />
  );
}

export default PlaceImage;