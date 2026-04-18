import { ReactNode } from "react";
import * as B from "../../../core/styles/BaseComponents.styles";

interface PageLayout7030Props {
  tableContent: ReactNode;
  cardContent: ReactNode;
  className?: string;
}

export default function PageLayout7030({ tableContent, cardContent, className }: PageLayout7030Props) {
  return (
    <B.MainLayout7030 className={className}>
      <B.LeftColumn>
        {tableContent}
      </B.LeftColumn>
      <B.RightColumn>
        {cardContent}
      </B.RightColumn>
    </B.MainLayout7030>
  );
}
