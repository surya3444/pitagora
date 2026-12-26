import { legalMetadata, LegalPage, type LegalProps } from "@/components/LegalPage";

export const generateMetadata = (props: LegalProps) => legalMetadata(props, "privacy");
export default (props: LegalProps) => <LegalPage {...props} page="privacy" />;
