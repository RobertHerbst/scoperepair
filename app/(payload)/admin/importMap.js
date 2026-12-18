import { InquiryView as InquiryView_660a88f3dc095f2ed34f01dacdc54d70 } from '@/cms/admin/InquiryView'
import { StatusCell as StatusCell_d8a7bbf994b0ebaeae39555164ec961b } from '@/cms/admin/Cells'
import { PriceCell as PriceCell_d8a7bbf994b0ebaeae39555164ec961b } from '@/cms/admin/Cells'
import { LegacyImage as LegacyImage_078d569abdcd7ab6cd9c9171a77d5b53 } from '@/cms/admin/LegacyImage'
import { PhotoRowLabel as PhotoRowLabel_b51a9072b7ee86344f4ad5c082ab41d5 } from '@/cms/admin/PhotoRowLabel'
import { SpecRowLabel as SpecRowLabel_b633413ec310b79049daca514e4986f8 } from '@/cms/admin/SpecRowLabel'
import { RscEntryLexicalCell as RscEntryLexicalCell_44fe37237e0ebf4470c9990d8cb7b07e } from '@payloadcms/richtext-lexical/rsc'
import { RscEntryLexicalField as RscEntryLexicalField_44fe37237e0ebf4470c9990d8cb7b07e } from '@payloadcms/richtext-lexical/rsc'
import { LexicalDiffComponent as LexicalDiffComponent_44fe37237e0ebf4470c9990d8cb7b07e } from '@payloadcms/richtext-lexical/rsc'
import { InlineToolbarFeatureClient as InlineToolbarFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { FixedToolbarFeatureClient as FixedToolbarFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { LinkFeatureClient as LinkFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { OrderedListFeatureClient as OrderedListFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { UnorderedListFeatureClient as UnorderedListFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { BoldFeatureClient as BoldFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { ItalicFeatureClient as ItalicFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { HeadingFeatureClient as HeadingFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { ParagraphFeatureClient as ParagraphFeatureClient_e70f5e05f09f93e00b997edb1ef0c864 } from '@payloadcms/richtext-lexical/client'
import { AccRowLabel as AccRowLabel_54ab3b10390a373341a6cd243cbeb3bc } from '@/cms/admin/AccRowLabel'
import { HiddenCell as HiddenCell_d8a7bbf994b0ebaeae39555164ec961b } from '@/cms/admin/Cells'
import { Icon as Icon_cbce226e6b44cd430d750067edeca5e2 } from '@/cms/admin/Brand'
import { Logo as Logo_cbce226e6b44cd430d750067edeca5e2 } from '@/cms/admin/Brand'
import { NavDashboard as NavDashboard_5dff1cac7a55d607afe94077d370b280 } from '@/cms/admin/NavDashboard'
import { Dashboard as Dashboard_e4e732717b3a3dd7c3946c880015a069 } from '@/cms/admin/dashboard/Dashboard'
import { CollectionCards as CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1 } from '@payloadcms/next/rsc'
import { VercelBlobClientUploadHandler as VercelBlobClientUploadHandler_16c82c5e25f430251a3e3ba57219ff4e } from '@payloadcms/storage-vercel-blob/client'

/** @type import('payload').ImportMap */
export const importMap = {
  "@/cms/admin/InquiryView#InquiryView": InquiryView_660a88f3dc095f2ed34f01dacdc54d70,
  "@/cms/admin/Cells#StatusCell": StatusCell_d8a7bbf994b0ebaeae39555164ec961b,
  "@/cms/admin/Cells#PriceCell": PriceCell_d8a7bbf994b0ebaeae39555164ec961b,
  "@/cms/admin/LegacyImage#LegacyImage": LegacyImage_078d569abdcd7ab6cd9c9171a77d5b53,
  "@/cms/admin/PhotoRowLabel#PhotoRowLabel": PhotoRowLabel_b51a9072b7ee86344f4ad5c082ab41d5,
  "@/cms/admin/SpecRowLabel#SpecRowLabel": SpecRowLabel_b633413ec310b79049daca514e4986f8,
  "@payloadcms/richtext-lexical/rsc#RscEntryLexicalCell": RscEntryLexicalCell_44fe37237e0ebf4470c9990d8cb7b07e,
  "@payloadcms/richtext-lexical/rsc#RscEntryLexicalField": RscEntryLexicalField_44fe37237e0ebf4470c9990d8cb7b07e,
  "@payloadcms/richtext-lexical/rsc#LexicalDiffComponent": LexicalDiffComponent_44fe37237e0ebf4470c9990d8cb7b07e,
  "@payloadcms/richtext-lexical/client#InlineToolbarFeatureClient": InlineToolbarFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#FixedToolbarFeatureClient": FixedToolbarFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#LinkFeatureClient": LinkFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#OrderedListFeatureClient": OrderedListFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#UnorderedListFeatureClient": UnorderedListFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#BoldFeatureClient": BoldFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#ItalicFeatureClient": ItalicFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#HeadingFeatureClient": HeadingFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@payloadcms/richtext-lexical/client#ParagraphFeatureClient": ParagraphFeatureClient_e70f5e05f09f93e00b997edb1ef0c864,
  "@/cms/admin/AccRowLabel#AccRowLabel": AccRowLabel_54ab3b10390a373341a6cd243cbeb3bc,
  "@/cms/admin/Cells#HiddenCell": HiddenCell_d8a7bbf994b0ebaeae39555164ec961b,
  "@/cms/admin/Brand#Icon": Icon_cbce226e6b44cd430d750067edeca5e2,
  "@/cms/admin/Brand#Logo": Logo_cbce226e6b44cd430d750067edeca5e2,
  "@/cms/admin/NavDashboard#NavDashboard": NavDashboard_5dff1cac7a55d607afe94077d370b280,
  "@/cms/admin/dashboard/Dashboard#Dashboard": Dashboard_e4e732717b3a3dd7c3946c880015a069,
  "@payloadcms/next/rsc#CollectionCards": CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1,
  "@payloadcms/storage-vercel-blob/client#VercelBlobClientUploadHandler": VercelBlobClientUploadHandler_16c82c5e25f430251a3e3ba57219ff4e
}
