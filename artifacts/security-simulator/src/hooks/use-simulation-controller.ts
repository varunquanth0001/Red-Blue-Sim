import { useState, useEffect, useRef } from 'react';
import { 
  useGetSimulationState, 
  useStartSimulation, 
  useStopSimulation, 
  useResetSimulation, 
  useRunNextRound 
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

export function useSimulationController() {
  const queryClient = useQueryClient();
  const [isAutoRun, setIsAutoRun] = useState(false);
  
  // Use the generated query hook for polling the state
  const { data: state, isLoading, isError } = useGetSimulationState({
    query: {
      refetchInterval: (query) => {
        // Poll every 1 second if running
        const currentStatus = query.state.data?.status;
        return currentStatus === 'running' ? 1000 : false;
      }
    }
  });

  const startMutation = useStartSimulation({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/simulation/state'] })
    }
  });

  const stopMutation = useStopSimulation({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/simulation/state'] })
    }
  });

  const resetMutation = useResetSimulation({
    mutation: {
      onSuccess: () => {
        setIsAutoRun(false);
        queryClient.invalidateQueries({ queryKey: ['/api/simulation/state'] });
      }
    }
  });

  const nextRoundMutation = useRunNextRound({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/simulation/state'] })
    }
  });

  // Auto-run logic: if auto-run is toggled on, and we are not completed/stopped, periodically call nextRound
  const autoRunTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isAutoRun && state?.status === 'running' && state?.currentState !== 'COMPLETE') {
      // Setup interval to step through states
      autoRunTimerRef.current = setInterval(() => {
        if (!nextRoundMutation.isPending) {
          nextRoundMutation.mutate();
        }
      }, 2500); // 2.5 seconds between automated round cycles
    } else {
      if (autoRunTimerRef.current) {
        clearInterval(autoRunTimerRef.current);
      }
    }

    return () => {
      if (autoRunTimerRef.current) {
        clearInterval(autoRunTimerRef.current);
      }
    };
  }, [isAutoRun, state?.status, state?.currentState, nextRoundMutation.isPending]);

  return {
    state,
    isLoading,
    isError,
    isAutoRun,
    setIsAutoRun,
    start: (seed: number) => startMutation.mutate({ data: { seed, totalRounds: 10 } }),
    stop: () => stopMutation.mutate(),
    reset: () => resetMutation.mutate(),
    nextRound: () => nextRoundMutation.mutate(),
    isPending: startMutation.isPending || stopMutation.isPending || resetMutation.isPending || nextRoundMutation.isPending
  };
}
