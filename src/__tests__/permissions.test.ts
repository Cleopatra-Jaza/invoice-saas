import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    membership: { findFirst: vi.fn() },
  },
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
  redirect: vi.fn(),
}));

import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/permissions";
import { requireOrg } from "@/lib/session";

const findFirst = vi.mocked(prisma.membership.findFirst);
const session = vi.mocked(getServerSession);
const notFoundMock = vi.mocked(notFound);
const redirectMock = vi.mocked(redirect);

function membership(role: "OWNER" | "MEMBER") {
  return {
    organizationId: "org_1",
    role,
    organization: { id: "org_1", name: "Demo Studio", slug: "demo-studio" },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  session.mockResolvedValue({ user: { id: "user_1" } } as never);
  notFoundMock.mockImplementation(() => {
    throw new Error("NEXT_NOT_FOUND");
  });
  redirectMock.mockImplementation(() => {
    throw new Error("NEXT_REDIRECT");
  });
});

describe("requireOwner", () => {
  it("grants owner privileges to an OWNER", async () => {
    findFirst.mockResolvedValue(membership("OWNER") as never);

    const ctx = await requireOwner("demo-studio");

    expect(ctx.isOwner).toBe(true);
    expect(ctx.organizationId).toBe("org_1");
    expect(ctx.role).toBe("OWNER");
  });

  it("denies owner privileges to a MEMBER", async () => {
    findFirst.mockResolvedValue(membership("MEMBER") as never);

    const ctx = await requireOwner("demo-studio");

    expect(ctx.isOwner).toBe(false);
    expect(ctx.role).toBe("MEMBER");
  });
});

describe("requireOrg tenant scoping", () => {
  it("scopes data access to the membership's organizationId", async () => {
    findFirst.mockResolvedValue(membership("MEMBER") as never);

    const ctx = await requireOrg("demo-studio");

    expect(ctx.organizationId).toBe("org_1");
    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: "user_1",
          organization: { slug: "demo-studio" },
        }),
      })
    );
  });

  it("blocks users who are not members of the organization", async () => {
    findFirst.mockResolvedValue(null);

    await expect(requireOrg("other-org")).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFoundMock).toHaveBeenCalled();
  });

  it("redirects unauthenticated users to login", async () => {
    session.mockResolvedValue(null);

    await expect(requireOrg("demo-studio")).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/login");
    expect(findFirst).not.toHaveBeenCalled();
  });
});