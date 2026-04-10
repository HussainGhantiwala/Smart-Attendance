import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { getCachedValue, setCachedValue } from "../services/cacheService";

export const useCachedCollection = ({
  cacheKey,
  queryFactory,
  dependencies = [],
  defaultValue = [],
  transform = (doc) => ({ id: doc.id, ...doc.data() }),
  enabled = true,
}) => {
  const [data, setData] = useState(defaultValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let unsubscribe;
    let mounted = true;

    const bootstrap = async () => {
      setLoading(true);
      setError("");

      const cached = await getCachedValue(cacheKey, defaultValue);
      if (mounted && cached) {
        setData(cached);
      }

      if (!enabled) {
        if (mounted) {
          setLoading(false);
        }
        return;
      }

      try {
        const queryRef = queryFactory();
        unsubscribe = onSnapshot(
          queryRef,
          async (snapshot) => {
            const nextData = snapshot.docs.map(transform);
            if (!mounted) {
              return;
            }
            setData(nextData);
            setLoading(false);
            await setCachedValue(cacheKey, nextData);
          },
          (snapshotError) => {
            if (!mounted) {
              return;
            }
            setError(snapshotError.message || "Failed to sync data.");
            setLoading(false);
          }
        );
      } catch (queryError) {
        if (!mounted) {
          return;
        }
        setError(queryError.message || "Unable to start live updates.");
        setLoading(false);
      }
    };

    bootstrap();

    return () => {
      mounted = false;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [cacheKey, enabled, ...dependencies]);

  return { data, loading, error, setData };
};
