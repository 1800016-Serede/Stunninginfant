import type { GlobalConfig } from "payload";

import { revalidateGlobal } from "../hooks/revalidate";

const SECTION_KEYS = [
  { label: "Transformation", value: "transformation" },
  { label: "About", value: "about" },
  { label: "Services", value: "services" },
  { label: "Work", value: "work" },
  { label: "Experience", value: "experience" },
  { label: "Innovation Lab", value: "lab" },
  { label: "Credibility", value: "credibility" },
  { label: "Contact", value: "contact" },
];

/**
 * Everything on the home page. `sections` owns order and visibility; each tab
 * below owns the copy and media for one of those sections. A section with no
 * content stays hidden on the site even when it is switched on here.
 */
export const HomePage: GlobalConfig = {
  slug: "home-page",
  label: "Home page",
  admin: { group: "Content" },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Hero",
          fields: [
            {
              name: "heroHeading",
              type: "array",
              labels: { singular: "Line", plural: "Lines" },
              maxRows: 3,
              admin: { description: "Up to three lines. The last one takes the accent colour." },
              fields: [{ name: "line", type: "text", required: true, maxLength: 60 }],
            },
            { name: "heroSupport", type: "textarea", maxLength: 400 },
            {
              name: "heroPrimary",
              type: "group",
              fields: [
                { name: "label", type: "text", maxLength: 40 },
                { name: "href", type: "text", maxLength: 120 },
              ],
            },
            {
              name: "heroSecondary",
              type: "group",
              fields: [
                { name: "label", type: "text", maxLength: 40 },
                { name: "href", type: "text", maxLength: 120 },
              ],
            },
          ],
        },
        {
          label: "Order",
          fields: [
            {
              name: "sections",
              type: "array",
              labels: { singular: "Section", plural: "Sections" },
              admin: { description: "Drag to reorder. Switch off to hide." },
              fields: [
                { name: "key", type: "select", required: true, options: SECTION_KEYS },
                { name: "enabled", type: "checkbox", defaultValue: true },
              ],
            },
          ],
        },
        {
          label: "Transformation",
          fields: [
            { name: "transformationLabel", type: "text", maxLength: 40 },
            { name: "transformationTitle", type: "text", maxLength: 140 },
            { name: "transformationLede", type: "textarea", maxLength: 400 },
            { name: "conceptLabel", type: "text", maxLength: 60, admin: { description: "Printed on each comparison, for example Concept demonstration." } },
            {
              name: "comparisons",
              type: "array",
              labels: { singular: "Comparison", plural: "Comparisons" },
              fields: [
                { name: "title", type: "text", required: true, maxLength: 100 },
                { name: "summary", type: "text", maxLength: 200 },
                {
                  name: "before",
                  type: "group",
                  fields: [
                    { name: "label", type: "text", maxLength: 40 },
                    { name: "image", type: "upload", relationTo: "media" },
                    { name: "note", type: "text", maxLength: 200 },
                  ],
                },
                {
                  name: "after",
                  type: "group",
                  fields: [
                    { name: "label", type: "text", maxLength: 40 },
                    { name: "image", type: "upload", relationTo: "media" },
                    { name: "note", type: "text", maxLength: 200 },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "About",
          fields: [
            { name: "aboutLabel", type: "text", maxLength: 40 },
            { name: "aboutTitle", type: "text", maxLength: 140 },
            { name: "aboutLede", type: "textarea", maxLength: 400 },
            { name: "aboutBio", type: "textarea", maxLength: 4000 },
            { name: "portrait", type: "upload", relationTo: "media" },
            { name: "cv", type: "upload", relationTo: "media", admin: { description: "PDF or document. Linked as a download when present." } },
          ],
        },
        {
          label: "Services",
          fields: [
            { name: "servicesLabel", type: "text", maxLength: 40 },
            { name: "servicesTitle", type: "text", maxLength: 140 },
            { name: "servicesLede", type: "textarea", maxLength: 400 },
            {
              name: "divisions",
              type: "array",
              labels: { singular: "Division", plural: "Divisions" },
              fields: [
                { name: "name", type: "text", required: true, maxLength: 80 },
                { name: "blurb", type: "textarea", maxLength: 400 },
                {
                  name: "items",
                  type: "array",
                  fields: [
                    { name: "title", type: "text", required: true, maxLength: 80 },
                    { name: "detail", type: "textarea", maxLength: 300 },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Work",
          fields: [
            { name: "workLabel", type: "text", maxLength: 40 },
            { name: "workTitle", type: "text", maxLength: 140 },
            { name: "workLede", type: "textarea", maxLength: 400 },
          ],
        },
        {
          label: "Experience",
          fields: [
            { name: "experienceLabel", type: "text", maxLength: 40 },
            { name: "experienceTitle", type: "text", maxLength: 140 },
            { name: "experienceLede", type: "textarea", maxLength: 400 },
            {
              name: "milestones",
              type: "array",
              labels: { singular: "Milestone", plural: "Milestones" },
              fields: [
                { name: "period", type: "text", required: true, maxLength: 40 },
                { name: "title", type: "text", required: true, maxLength: 100 },
                { name: "organisation", type: "text", maxLength: 100 },
                { name: "detail", type: "textarea", maxLength: 400 },
              ],
            },
          ],
        },
        {
          label: "Innovation Lab",
          fields: [
            { name: "labLabel", type: "text", maxLength: 40 },
            { name: "labTitle", type: "text", maxLength: 140 },
            { name: "labLede", type: "textarea", maxLength: 400 },
            {
              name: "labItems",
              type: "array",
              labels: { singular: "Item", plural: "Items" },
              fields: [
                { name: "title", type: "text", required: true, maxLength: 100 },
                {
                  name: "stage",
                  type: "select",
                  required: true,
                  defaultValue: "idea",
                  options: [
                    { label: "Idea", value: "idea" },
                    { label: "Prototype", value: "prototype" },
                    { label: "Live", value: "live" },
                  ],
                },
                { name: "detail", type: "textarea", maxLength: 400 },
                { name: "link", type: "text", maxLength: 300 },
              ],
            },
          ],
        },
        {
          label: "Credibility",
          fields: [
            { name: "credibilityLabel", type: "text", maxLength: 40 },
            { name: "credibilityTitle", type: "text", maxLength: 140 },
            { name: "credibilityLede", type: "textarea", maxLength: 400 },
            {
              name: "testimonials",
              type: "array",
              labels: { singular: "Testimonial", plural: "Testimonials" },
              admin: { description: "Only ones marked approved are published." },
              fields: [
                { name: "quote", type: "textarea", required: true, maxLength: 600 },
                { name: "attribution", type: "text", maxLength: 100 },
                { name: "role", type: "text", maxLength: 100 },
                { name: "approved", type: "checkbox", defaultValue: false },
              ],
            },
            {
              name: "partners",
              type: "array",
              labels: { singular: "Partner", plural: "Partners" },
              fields: [
                { name: "name", type: "text", required: true, maxLength: 80 },
                { name: "logo", type: "upload", relationTo: "media" },
                { name: "url", type: "text", maxLength: 300 },
              ],
            },
            {
              name: "certifications",
              type: "array",
              labels: { singular: "Certification", plural: "Certifications" },
              fields: [
                { name: "name", type: "text", required: true, maxLength: 100 },
                { name: "issuer", type: "text", maxLength: 100 },
                { name: "year", type: "text", maxLength: 12 },
              ],
            },
          ],
        },
        {
          label: "Contact",
          fields: [
            { name: "contactLabel", type: "text", maxLength: 40 },
            { name: "contactTitle", type: "text", maxLength: 140 },
            { name: "contactLede", type: "textarea", maxLength: 400 },
          ],
        },
      ],
    },
  ],
};
