import { useEffect, useRef, useCallback } from 'react';
import { cn } from '../../lib/utils';

interface InfiniteScrollProps {
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
  threshold?: number;
  className?: string;
  children: React.ReactNode;
  loadingComponent?: React.ReactNode;
  endMessage?: React.ReactNode;
}

export const InfiniteScroll = ({
  hasMore,
  isLoading,
  onLoadMore,
  threshold = 200,
  className,
  children,
  loadingComponent,
  endMessage
}: InfiniteScrollProps) => {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement | null>(null);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target.isIntersecting && hasMore && !isLoading) {
        onLoadMore();
      }
    },
    [hasMore, isLoading, onLoadMore]
  );

  useEffect(() => {
    if (loadingRef.current) {
      observerRef.current = new IntersectionObserver(handleObserver, {
        threshold: 0.1,
        rootMargin: `${threshold}px`,
      });
      observerRef.current.observe(loadingRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [handleObserver, threshold]);

  const defaultLoadingComponent = (
    <div className="flex justify-center items-center py-4">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      <span className="ml-2 text-sm text-muted-foreground">Загрузка...</span>
    </div>
  );

  const defaultEndMessage = (
    <div className="text-center py-4 text-sm text-muted-foreground">
      Все данные загружены
    </div>
  );

  return (
    <div className={cn("space-y-4", className)}>
      {children}
      
      {hasMore && (
        <div ref={loadingRef}>
          {isLoading ? (loadingComponent || defaultLoadingComponent) : null}
        </div>
      )}
      
      {!hasMore && !isLoading && (endMessage || defaultEndMessage)}
    </div>
  );
};

