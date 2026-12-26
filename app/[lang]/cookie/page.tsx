import { legalMetadata, LegalPage, type LegalProps } from "@/components/LegalPage";

export const generateMetadata = (props: LegalProps) => legalMetadata(props, "cookie");
export default (props: LegalProps) => <LegalPage {...props} page="cookie" />;
