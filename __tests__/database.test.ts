import { createSchool, getSchoolByDomain, getSchoolById, updateSchool, deleteSchool, listSchools } from "@/lib/database";

describe("Database - School Config", () => {
  const testDomain = `test-${Date.now()}.edu.vn`;
  let createdId: string;

  test("createSchool creates a new school config", () => {
    const id = createSchool({
      name: "Test School",
      domain: testDomain,
      primaryColor: "#ff0000",
      botName: "TestBot",
      botAvatar: "",
      welcomeMessage: "Hi there!",
      systemPrompt: "Be helpful",
    });

    createdId = id;
    expect(id).toBeTruthy();
    expect(typeof id).toBe("string");
  });

  test("getSchoolByDomain finds the school", () => {
    const school = getSchoolByDomain(testDomain);
    expect(school).not.toBeNull();
    expect(school?.name).toBe("Test School");
    expect(school?.botName).toBe("TestBot");
  });

  test("getSchoolById finds the school", () => {
    const school = getSchoolById(createdId);
    expect(school).not.toBeNull();
    expect(school?.domain).toBe(testDomain);
  });

  test("updateSchool modifies fields", () => {
    const success = updateSchool(createdId, {
      botName: "UpdatedBot",
      primaryColor: "#00ff00",
    });

    expect(success).toBe(true);

    const updated = getSchoolById(createdId);
    expect(updated?.botName).toBe("UpdatedBot");
    expect(updated?.primaryColor).toBe("#00ff00");
  });

  test("listSchools returns array with our school", () => {
    const schools = listSchools();
    expect(Array.isArray(schools)).toBe(true);
    expect(schools.some((s) => s.id === createdId)).toBe(true);
  });

  test("deleteSchool removes the school", () => {
    const success = deleteSchool(createdId);
    expect(success).toBe(true);

    const after = getSchoolById(createdId);
    expect(after).toBeNull();
  });
});
