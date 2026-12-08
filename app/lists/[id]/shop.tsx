import { useLocalSearchParams, useRouter } from "expo-router";
import PlanScreen from "../../../src/screens/PlanScreen";

export default function ListRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  return (
    <PlanScreen
      key={id}
      listId={id ?? ""}
      mode="shop"
      onTripFinished={(tripId) => router.replace({
        pathname: "/history/[id]", params: { id: tripId, completed: "1" },
      })}
      onHome={() => router.dismissTo("/")}
      onModeChange={(next) => {
        const target = {
          pathname:
            next === "shop"
              ? ("/lists/[id]/shop" as const)
              : ("/lists/[id]/plan" as const),
          params: { id },
        };
        if (next === "shop") router.push(target);
        else router.dismissTo(target);
      }}
    />
  );
}
