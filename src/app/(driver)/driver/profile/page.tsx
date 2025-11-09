"use client";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useUserStore, type DriverData } from "@/lib/store";
import { QRCodeService } from "@/lib/qr-code-utils";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import {
  parsePaymentMethods,
  serializePaymentMethods,
} from "@/utils/paymentMethods";

// Components
import ProfilePictureSection from "./components/ProfilePictureSection";
import VehiclePhotosSection from "./components/VehiclePhotosSection";
import LocationField from "./components/LocationField";
import ProfileInfoSection from "./components/ProfileInfoSection";
import {
  FlatRouteSpecialsSection,
  DistanceRatesSection,
} from "./components/FlatRatePromosSection";
import AuthSection from "./components/AuthSection";
import DeleteProfileModal from "./components/DeleteProfileModal";
import AvailabilitySection from "./components/AvailabilitySection";
import TrustapEscrowSection from "@/components/public/driver/TrustapEscrowSection";
import { Trash2 } from "lucide-react";
import ProfilePreviewModal from "./components/ProfilePreviewModal";
import type { PublicDriverProfileData } from "@/components/public/driver/DriverPublicProfile";
import AirportRunsSection from "./components/AirportRunsSection";

const ProfilePage = () => {
  const router = useRouter();
  const { driver, isAuthenticated } = useUserStore();
  const [loading, setLoading] = useState(true);
  const [editingFields, setEditingFields] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [tempFormData, setTempFormData] = useState<Record<string, string>>({});
  const [profileUrl, setProfileUrl] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<PublicDriverProfileData | null>(
    null
  );

  // Form state
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    vehicle_type: "",
    hourly_rate: "",
    daily_rate: "",
    min_hours: "",
    flexible_hours_from: "",
    flexible_hours_to: "",
    promotional_text: "",
    payment_methods: "",
    profile_picture_url: "",
    vehicle_photo_urls: [] as string[],
    location: "",
    active: true,
    trustap_link: "",
    show_trustap_badge: false,
    wheelchair_available: false,
    luggage_available: false,
    offers_airport_runs: false,
    airport_list: [] as string[],
  });

  // Availability state
  const [availableDays, setAvailableDays] = useState<string[]>([]);

  // Flat rate promos state
  const [flatRouteSpecials, setFlatRouteSpecials] = useState<
    Array<{
      id: string;
      from: string;
      to: string;
      cost: string;
    }>
  >([]);
  const [distanceRates, setDistanceRates] = useState<
    Array<{
      id: string;
      name: string;
      distanceRange: string;
      price: string;
    }>
  >([]);

  const previewFormData = useMemo(() => ({
    ...formData,
    ...tempFormData,
  }), [formData, tempFormData]);

  const buildPreviewDriverData = useCallback((): PublicDriverProfileData => {
    const parseRate = (value: string | number | null | undefined) => {
      if (value === undefined || value === null || value === "") {
        return null;
      }
      const numericValue = Number(value);
      return Number.isFinite(numericValue) ? numericValue : null;
    };

    const firstName = previewFormData.first_name || "";
    const lastName = previewFormData.last_name || "";

    return {
      id: driver?.id ?? "preview",
      first_name: firstName,
      last_name: lastName,
      profile_picture_url: previewFormData.profile_picture_url || null,
      verified: driver?.verified ?? false,
      location: previewFormData.location || null,
      active: formData.active,
      vehicle_type: previewFormData.vehicle_type || null,
      vehicle_photo_urls:
        formData.vehicle_photo_urls && formData.vehicle_photo_urls.length > 0
          ? formData.vehicle_photo_urls
          : null,
      hourly_rate: parseRate(previewFormData.hourly_rate),
      daily_rate: parseRate(previewFormData.daily_rate),
      flat_route_specials:
        flatRouteSpecials.length > 0 ? flatRouteSpecials : null,
      distance_rates:
        distanceRates.length > 0 ? distanceRates : null,
      promotional_text: previewFormData.promotional_text || null,
      payment_methods: previewFormData.payment_methods || null,
      phone: previewFormData.phone || null,
      trustap_link: previewFormData.trustap_link || null,
      show_trustap_badge: formData.show_trustap_badge,
      wheelchair_available: formData.wheelchair_available,
      luggage_available: formData.luggage_available,
      offers_airport_runs: formData.offers_airport_runs,
      airport_list:
        formData.offers_airport_runs && formData.airport_list.length > 0
          ? formData.airport_list
          : null,
    };
  }, [
    driver,
    formData,
    previewFormData,
    flatRouteSpecials,
    distanceRates,
  ]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/driver/login");
    }
  }, [isAuthenticated, router]);

  // Fetch driver profile data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!driver?.id) {
          // Try to fetch from API if not in store
          const response = await fetch("/api/drivers/profile");
          if (response.ok) {
            const result = await response.json();
            const driverData = result.data as Partial<DriverData>;
            populateFormData(driverData);
            if (
              driverData.id &&
              driverData.first_name &&
              driverData.last_name
            ) {
              generateQRCode(
                driverData as {
                  id: string;
                  first_name: string;
                  last_name: string;
                }
              );
            }
          }
        } else {
          populateFormData(driver);
          if (driver.id && driver.first_name && driver.last_name) {
            generateQRCode(driver);
          }
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchProfile();
    }
  }, [isAuthenticated, driver]);

  const populateFormData = (
    driverData: Partial<DriverData> & {
      vehicle_photo_urls?: string[] | null;
      payment_methods?: string | null;
      location?: string | null;
      address?: string | null;
    }
  ) => {
    // Handle vehicle photos - use array format
    const vehiclePhotos: string[] =
      driverData.vehicle_photo_urls &&
      Array.isArray(driverData.vehicle_photo_urls)
        ? driverData.vehicle_photo_urls.filter(
            (url) => url && url.trim() !== ""
          )
        : [];

    const normalizedAirportList =
      driverData.airport_list && Array.isArray(driverData.airport_list)
        ? driverData.airport_list
            .map((code) => (code ?? "").toString().toUpperCase())
            .filter((code) => code.length > 0)
        : [];

    const normalizedPaymentMethods = serializePaymentMethods(
      parsePaymentMethods(driverData.payment_methods || "")
    );

    setFormData({
      first_name: driverData.first_name || "",
      last_name: driverData.last_name || "",
      email: driverData.email || "",
      phone: driverData.phone || "",
      vehicle_type: driverData.vehicle_type || "",
      hourly_rate: driverData.hourly_rate?.toString() || "",
      daily_rate: driverData.daily_rate?.toString() || "",
      min_hours: driverData.min_hours?.toString() || "",
      flexible_hours_from: driverData.flexible_hours_from || "",
      flexible_hours_to: driverData.flexible_hours_to || "",
      promotional_text: driverData.promotional_text || "",
      payment_methods: normalizedPaymentMethods,
      profile_picture_url: driverData.profile_picture_url || "",
      vehicle_photo_urls: vehiclePhotos,
      location: driverData.location || driverData.address || "",
      active: driverData.active !== false,
      trustap_link: driverData.trustap_link || "",
      show_trustap_badge: driverData.show_trustap_badge || false,
      wheelchair_available: driverData.wheelchair_available ?? false,
      luggage_available: driverData.luggage_available ?? false,
      offers_airport_runs: driverData.offers_airport_runs ?? false,
      airport_list: normalizedAirportList,
    });

    // Load flat route specials
    if (
      driverData.flat_route_specials &&
      Array.isArray(driverData.flat_route_specials)
    ) {
      setFlatRouteSpecials(driverData.flat_route_specials);
    } else {
      setFlatRouteSpecials([]);
    }

    // Load distance rates
    if (driverData.distance_rates && Array.isArray(driverData.distance_rates)) {
      setDistanceRates(driverData.distance_rates);
    } else {
      setDistanceRates([]);
    }

    // Load available days
    if (driverData.available_days && Array.isArray(driverData.available_days)) {
      setAvailableDays(driverData.available_days);
    } else {
      setAvailableDays([]);
    }
  };

  const generateQRCode = async (driverData: {
    id: string;
    first_name: string;
    last_name: string;
  }) => {
    try {
      const driverName = `${driverData.first_name} ${driverData.last_name}`;
      const generatedProfileUrl = QRCodeService.generateProfileUrl(
        driverData.id,
        driverName
      );
      setProfileUrl(generatedProfileUrl);
      const qrCodeUrl = await QRCodeService.generateQRCodeDataUrl(
        generatedProfileUrl
      );
      setQrCodeDataUrl(qrCodeUrl);
    } catch (error) {
      console.error("Error generating QR code:", error);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    if (editingFields.has(field)) {
      // Update temp data when editing a field
      setTempFormData((prev) => ({ ...prev, [field]: value.toString() }));
    } else {
      // Update form data directly for non-editing fields (like images, location)
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleAirportToggle = (value: boolean) => {
    setFormData((prev) => ({
      ...prev,
      offers_airport_runs: value,
      airport_list: value ? prev.airport_list : [],
    }));
  };

  const handleAirportSelectionToggle = (code: string) => {
    const normalizedCode = code.toUpperCase();
    setFormData((prev) => {
      const currentList = prev.airport_list || [];
      const exists = currentList.includes(normalizedCode);
      const updatedList = exists
        ? currentList.filter((item) => item !== normalizedCode)
        : [...currentList, normalizedCode];
      return {
        ...prev,
        airport_list: updatedList,
      };
    });
  };

  const handleStartEdit = (field: string) => {
    // Add field to editing set
    setEditingFields((prev) => new Set(prev).add(field));

    // Store current value(s) in temp data
    if (field === "name") {
      setTempFormData((prev) => ({
        ...prev,
        first_name: formData.first_name,
        last_name: formData.last_name,
      }));
    } else {
      setTempFormData((prev) => ({
        ...prev,
        [field]: formData[field as keyof typeof formData]?.toString() || "",
      }));
    }
  };

  const handleCancelEdit = () => {
    setEditingFields(new Set());
    setTempFormData({});
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      const formDataToSend = new FormData();

      // Save all edited fields
      editingFields.forEach((field) => {
        if (field === "name") {
          const firstName = tempFormData.first_name || formData.first_name;
          const lastName = tempFormData.last_name || formData.last_name;
          formDataToSend.append("first_name", firstName);
          formDataToSend.append("last_name", lastName);
          setFormData((prev) => ({
            ...prev,
            first_name: firstName,
            last_name: lastName,
          }));
        } else {
          const updatedValue =
            tempFormData[field] ||
            formData[field as keyof typeof formData]?.toString() ||
            "";
          formDataToSend.append(field, updatedValue);
          setFormData((prev) => ({ ...prev, [field]: updatedValue }));
        }
      });

      const response = await fetch("/api/drivers/profile", {
        method: "PUT",
        body: formDataToSend,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update profile");
      }

      // Update store with new data
      if (result.data) {
        const { setDriver } = useUserStore.getState();
        setDriver(result.data);
      }

      toast.success("Profile updated successfully");
      setEditingFields(new Set());
      setTempFormData({});
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update profile"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (
    field: string,
    file: File | null,
    uploadedUrl?: string
  ) => {
    if (field === "vehicle_photo_urls") {
      // Handle vehicle photos array
      if (!file) {
        return; // Vehicle photos removal is handled separately if needed
      }

      let finalUrl = uploadedUrl;

      if (!uploadedUrl) {
        // Upload file
        try {
          const fileExt = file.name.split(".").pop();
          const fileName = `${Date.now()}-${Math.random()
            .toString(36)
            .substring(7)}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from("pullup-assets")
            .upload(fileName, file, {
              cacheControl: "3600",
              upsert: false,
            });

          if (uploadError) {
            toast.error("Failed to upload image");
            return;
          }

          const {
            data: { publicUrl },
          } = supabase.storage.from("pullup-assets").getPublicUrl(fileName);
          finalUrl = publicUrl;
        } catch (error) {
          console.error("Upload error:", error);
          toast.error("Failed to upload image");
          return;
        }
      }

      // Add new photo to array
      if (finalUrl) {
        setFormData((prev) => ({
          ...prev,
          vehicle_photo_urls: [...prev.vehicle_photo_urls, finalUrl!],
        }));

        // Auto-save to API
        try {
          const formDataToSend = new FormData();
          const updatedPhotos = [...formData.vehicle_photo_urls, finalUrl];
          formDataToSend.append(
            "vehicle_photo_urls",
            JSON.stringify(updatedPhotos)
          );

          const response = await fetch("/api/drivers/profile", {
            method: "PUT",
            body: formDataToSend,
          });

          if (response.ok) {
            const result = await response.json();
            if (result.data) {
              const { setDriver } = useUserStore.getState();
              setDriver(result.data);
            }
            toast.success("Vehicle photo added successfully");
          } else {
            throw new Error("Failed to save");
          }
        } catch (error) {
          console.error("Error saving image:", error);
          toast.error("Failed to save image");
          // Revert on error
          setFormData((prev) => ({
            ...prev,
            vehicle_photo_urls: prev.vehicle_photo_urls.slice(0, -1),
          }));
        }
      }
      return;
    }

    // Handle other images (profile picture)
    if (!file) {
      setFormData((prev) => ({ ...prev, [field]: "" }));
      // Auto-save removal
      const formDataToSend = new FormData();
      formDataToSend.append(field, "");
      try {
        await fetch("/api/drivers/profile", {
          method: "PUT",
          body: formDataToSend,
        });
        toast.success("Image removed");
      } catch {
        toast.error("Failed to remove image");
      }
      return;
    }

    let finalUrl = uploadedUrl;

    if (!uploadedUrl) {
      // Upload file
      try {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random()
          .toString(36)
          .substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("pullup-assets")
          .upload(fileName, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          toast.error("Failed to upload image");
          return;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("pullup-assets").getPublicUrl(fileName);
        finalUrl = publicUrl;
      } catch (error) {
        console.error("Upload error:", error);
        toast.error("Failed to upload image");
        return;
      }
    }

    // Update form data
    setFormData((prev) => ({ ...prev, [field]: finalUrl || "" }));

    // Auto-save to API
    if (finalUrl) {
      try {
        const formDataToSend = new FormData();
        formDataToSend.append(field, finalUrl);

        const response = await fetch("/api/drivers/profile", {
          method: "PUT",
          body: formDataToSend,
        });

        if (response.ok) {
          const result = await response.json();
          if (result.data) {
            const { setDriver } = useUserStore.getState();
            setDriver(result.data);
          }
          toast.success("Image updated successfully");
        } else {
          throw new Error("Failed to save");
        }
      } catch (error) {
        console.error("Error saving image:", error);
        toast.error("Failed to save image");
      }
    }
  };

  const handleDeleteProfile = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch("/api/drivers/profile", {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete profile");
      }

      toast.success("Profile deleted successfully");
      const { logout } = useUserStore.getState();
      logout();
      router.push("/");
    } catch (error) {
      console.error("Error deleting profile:", error);
      toast.error("Failed to delete profile");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleDownloadQR = async () => {
    if (!driver) return;
    try {
      const driverName = `${driver.first_name} ${driver.last_name}`;
      const url =
        profileUrl ||
        QRCodeService.generateProfileUrl(driver.id, driverName);
      await QRCodeService.downloadQRCodePNG(
        url,
        `qr-code-${driver.id}.png`
      );
      toast.success("QR code downloaded");
    } catch (error) {
      console.error("Error downloading QR code:", error);
      toast.error("Failed to download QR code");
    }
  };

  const handleShareProfile = () => {
    if (!driver) return;
    const driverName = `${driver.first_name} ${driver.last_name}`;
    const url =
      profileUrl ||
      QRCodeService.generateProfileUrl(driver.id, driverName);

    if (navigator.share) {
      navigator
        .share({
          title: `Check out ${driverName} on Pull-Up`,
          text: `View ${driverName}'s driver profile`,
          url,
        })
        .catch(() => {
          // Fallback to copy
          navigator.clipboard.writeText(url);
          toast.success("Profile link copied to clipboard");
        });
    } else {
      // Fallback to copy
      navigator.clipboard.writeText(url);
      toast.success("Profile link copied to clipboard");
    }
  };

  const handlePreviewProfile = () => {
    setPreviewData(buildPreviewDriverData());
    setIsPreviewOpen(true);
  };

  useEffect(() => {
    if (isPreviewOpen) {
      setPreviewData(buildPreviewDriverData());
    }
  }, [
    isPreviewOpen,
    buildPreviewDriverData,
    formData,
    tempFormData,
    flatRouteSpecials,
    distanceRates,
  ]);

  if (loading) {
    return (
      <div className="container-premium">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-text-primary">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-premium !pt-[30px] !pb-[88px]">
      <ProfilePictureSection
        profilePictureUrl={formData.profile_picture_url}
        qrCodeDataUrl={qrCodeDataUrl}
        isVerified={driver?.verified}
        onImageUpload={(file, url) =>
          handleImageUpload("profile_picture_url", file || null, url)
        }
        onDownloadQR={handleDownloadQR}
        onShareProfile={handleShareProfile}
        onPreviewProfile={handlePreviewProfile}
      />

      {/* <ProfileViewsSection /> */}

      <VehiclePhotosSection
        vehiclePhotos={formData.vehicle_photo_urls}
        onImageUpload={(file, url) =>
          handleImageUpload("vehicle_photo_urls", file || null, url)
        }
      />

      <LocationField
        location={formData.location}
        onLocationChange={(location) => {
          const previousLocation = formData.location;
          handleInputChange("location", location);
          // Auto-save location immediately
          const formDataToSend = new FormData();
          formDataToSend.append("location", location);
          fetch("/api/drivers/profile", {
            method: "PUT",
            body: formDataToSend,
          })
            .then(async (response) => {
              if (response.ok) {
                const result = await response.json();
                // Update store with new location
                if (result.data) {
                  const { setDriver, driver: currentDriver } = useUserStore.getState();
                  if (currentDriver) {
                    setDriver({ ...currentDriver, location: result.data.location } as DriverData);
                  }
                }
                toast.success("Location updated");
              } else {
                throw new Error("Failed to update location");
              }
            })
            .catch(() => {
              toast.error("Failed to update location");
              // Revert location change on error
              handleInputChange("location", previousLocation);
            });
        }}
      />

      <ProfileInfoSection
        formData={{
          first_name: formData.first_name,
          last_name: formData.last_name,
          email: formData.email,
          phone: formData.phone,
          vehicle_type: formData.vehicle_type,
          hourly_rate: formData.hourly_rate,
          daily_rate: formData.daily_rate,
          payment_methods: formData.payment_methods,
          promotional_text: formData.promotional_text,
        }}
        editingFields={editingFields}
        isSaving={isSaving}
        tempFormData={tempFormData}
        onFieldChange={(field, value) => {
          setTempFormData((prev) => ({ ...prev, [field]: value }));
        }}
        onStartEdit={handleStartEdit}
        onSave={handleSaveAll}
        onCancelEdit={handleCancelEdit}
        onDeleteClick={() => setShowDeleteModal(true)}
      />

      <TrustapEscrowSection
        trustapLink={formData.trustap_link}
        showBadge={formData.show_trustap_badge}
        isDriverView={true}
        onLinkChange={async (link) => {
          const formDataToSend = new FormData();
          formDataToSend.append("trustap_link", link);
          try {
            const response = await fetch("/api/drivers/profile", {
              method: "PUT",
              body: formDataToSend,
            });
            if (response.ok) {
              const result = await response.json();
              if (result.data) {
                const { setDriver } = useUserStore.getState();
                setDriver(result.data);
              }
              setFormData((prev) => ({ ...prev, trustap_link: link }));
              toast.success("Trustap link updated");
            } else {
              throw new Error("Failed to update");
            }
          } catch (error) {
            console.error("Error updating Trustap link:", error);
            toast.error("Failed to update Trustap link");
          }
        }}
        onBadgeToggle={async (show) => {
          const formDataToSend = new FormData();
          formDataToSend.append("show_trustap_badge", show.toString());
          try {
            const response = await fetch("/api/drivers/profile", {
              method: "PUT",
              body: formDataToSend,
            });
            if (response.ok) {
              const result = await response.json();
              if (result.data) {
                const { setDriver } = useUserStore.getState();
                setDriver(result.data);
              }
              setFormData((prev) => ({ ...prev, show_trustap_badge: show }));
              toast.success("Badge visibility updated");
            } else {
              throw new Error("Failed to update");
            }
          } catch (error) {
            console.error("Error updating badge visibility:", error);
            toast.error("Failed to update badge visibility");
          }
        }}
      />

      <AvailabilitySection
        flexibleHoursFrom={formData.flexible_hours_from}
        flexibleHoursTo={formData.flexible_hours_to}
        availableDays={availableDays}
        wheelchairAvailable={formData.wheelchair_available}
        luggageAvailable={formData.luggage_available}
        isEditing={editingFields.has("availability")}
        isSaving={isSaving}
        onFlexibleHoursFromChange={(value) => {
          setFormData((prev) => ({ ...prev, flexible_hours_from: value }));
        }}
        onFlexibleHoursToChange={(value) => {
          setFormData((prev) => ({ ...prev, flexible_hours_to: value }));
        }}
        onAvailableDaysChange={setAvailableDays}
        onWheelchairToggle={(value) => {
          setFormData((prev) => ({ ...prev, wheelchair_available: value }));
        }}
        onLuggageToggle={(value) => {
          setFormData((prev) => ({ ...prev, luggage_available: value }));
        }}
        onEditClick={() => {
          setEditingFields((prev) => new Set(prev).add("availability"));
        }}
        onSave={async () => {
          setIsSaving(true);
          try {
            const formDataToSend = new FormData();
            formDataToSend.append("flexible_hours_from", formData.flexible_hours_from || "");
            formDataToSend.append("flexible_hours_to", formData.flexible_hours_to || "");
            formDataToSend.append("available_days", JSON.stringify(availableDays));
            formDataToSend.append(
              "wheelchair_available",
              formData.wheelchair_available ? "true" : "false"
            );
            formDataToSend.append(
              "luggage_available",
              formData.luggage_available ? "true" : "false"
            );

            const response = await fetch("/api/drivers/profile", {
              method: "PUT",
              body: formDataToSend,
            });

            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.error || "Failed to update availability");
            }

            if (result.data) {
              const { setDriver } = useUserStore.getState();
              setDriver(result.data);
            }

            toast.success("Availability updated successfully");
            setEditingFields((prev) => {
              const newSet = new Set(prev);
              newSet.delete("availability");
              return newSet;
            });
          } catch (error) {
            console.error("Error updating availability:", error);
            toast.error(
              error instanceof Error ? error.message : "Failed to update availability"
            );
          } finally {
            setIsSaving(false);
          }
        }}
        onCancel={() => {
          setEditingFields((prev) => {
            const newSet = new Set(prev);
            newSet.delete("availability");
            return newSet;
          });
          // Reload from driver data
          if (driver) populateFormData(driver);
        }}
      />

      <AirportRunsSection
        offersAirportRuns={formData.offers_airport_runs}
        selectedAirports={formData.airport_list}
        isEditing={editingFields.has("airport_runs")}
        isSaving={isSaving}
        onToggleOffers={handleAirportToggle}
        onToggleAirportSelection={handleAirportSelectionToggle}
        onEditClick={() => {
          setEditingFields((prev) => new Set(prev).add("airport_runs"));
        }}
        onSave={async () => {
          if (formData.offers_airport_runs && formData.airport_list.length === 0) {
            toast.error("Select at least one airport you serve.");
            return;
          }

          setIsSaving(true);
          try {
            const updatedAirports = Array.from(
              new Set(
                (formData.offers_airport_runs ? formData.airport_list : []).map((code) =>
                  code.toUpperCase()
                )
              )
            );

            const formDataToSend = new FormData();
            formDataToSend.append(
              "offers_airport_runs",
              formData.offers_airport_runs ? "true" : "false"
            );
            formDataToSend.append("airport_list", JSON.stringify(updatedAirports));

            const response = await fetch("/api/drivers/profile", {
              method: "PUT",
              body: formDataToSend,
            });

            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.error || "Failed to update airport runs");
            }

            if (result.data) {
              const { setDriver } = useUserStore.getState();
              setDriver(result.data);
              populateFormData(result.data);
            } else {
              setFormData((prev) => ({
                ...prev,
                airport_list: updatedAirports,
              }));
            }

            toast.success("Airport runs updated successfully");
            setEditingFields((prev) => {
              const next = new Set(prev);
              next.delete("airport_runs");
              return next;
            });
          } catch (error) {
            console.error("Error updating airport runs:", error);
            toast.error(
              error instanceof Error ? error.message : "Failed to update airport runs"
            );
          } finally {
            setIsSaving(false);
          }
        }}
        onCancel={() => {
          setEditingFields((prev) => {
            const next = new Set(prev);
            next.delete("airport_runs");
            return next;
          });
          if (driver) {
            populateFormData(driver);
          }
        }}
      />

      <FlatRouteSpecialsSection
        flatRouteSpecials={flatRouteSpecials}
        isEditing={editingFields.has("flat_route_specials")}
        isSaving={isSaving}
        onRouteSpecialsChange={setFlatRouteSpecials}
        onEditClick={() => {
          setEditingFields((prev) => new Set(prev).add("flat_route_specials"));
        }}
        onSave={async () => {
          setIsSaving(true);
          try {
            const formDataToSend = new FormData();
            formDataToSend.append(
              "flat_route_specials",
              JSON.stringify(flatRouteSpecials)
            );

            const response = await fetch("/api/drivers/profile", {
              method: "PUT",
              body: formDataToSend,
            });

            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.error || "Failed to update");
            }

            if (result.data) {
              const { setDriver } = useUserStore.getState();
              setDriver(result.data);
            }

            toast.success("Flat route specials updated successfully");
            setEditingFields((prev) => {
              const newSet = new Set(prev);
              newSet.delete("flat_route_specials");
              return newSet;
            });
          } catch (error) {
            console.error("Error updating flat route specials:", error);
            toast.error(
              error instanceof Error ? error.message : "Failed to update"
            );
          } finally {
            setIsSaving(false);
          }
        }}
        onCancel={() => {
          setEditingFields((prev) => {
            const newSet = new Set(prev);
            newSet.delete("flat_route_specials");
            return newSet;
          });
          if (driver) populateFormData(driver);
        }}
      />

      <DistanceRatesSection
        distanceRates={distanceRates}
        isEditing={editingFields.has("distance_rates")}
        isSaving={isSaving}
        onDistanceRatesChange={setDistanceRates}
        onEditClick={() => {
          setEditingFields((prev) => new Set(prev).add("distance_rates"));
        }}
        onSave={async () => {
          setIsSaving(true);
          try {
            const formDataToSend = new FormData();
            formDataToSend.append(
              "distance_rates",
              JSON.stringify(distanceRates)
            );

            const response = await fetch("/api/drivers/profile", {
              method: "PUT",
              body: formDataToSend,
            });

            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.error || "Failed to update");
            }

            if (result.data) {
              const { setDriver } = useUserStore.getState();
              setDriver(result.data);
            }

            toast.success("Distance rates updated successfully");
            setEditingFields((prev) => {
              const newSet = new Set(prev);
              newSet.delete("distance_rates");
              return newSet;
            });
          } catch (error) {
            console.error("Error updating distance rates:", error);
            toast.error(
              error instanceof Error ? error.message : "Failed to update"
            );
          } finally {
            setIsSaving(false);
          }
        }}
        onCancel={() => {
          setEditingFields((prev) => {
            const newSet = new Set(prev);
            newSet.delete("distance_rates");
            return newSet;
          });
          if (driver) populateFormData(driver);
        }}
      />

      <AuthSection
        email={formData.email}
        isEditing={editingFields.has("password")}
        isSaving={isSaving}
        onEditClick={() => {
          setEditingFields((prev) => new Set(prev).add("password"));
        }}
        onSave={async (currentPassword, newPassword) => {
          setIsSaving(true);
          try {
            const response = await fetch("/api/drivers/profile/password", {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                currentPassword,
                newPassword,
              }),
            });

            const result = await response.json();

            if (!response.ok) {
              throw new Error(result.error || "Failed to update password");
            }

            toast.success("Password updated successfully");
            setEditingFields((prev) => {
              const newSet = new Set(prev);
              newSet.delete("password");
              return newSet;
            });
          } catch (error) {
            console.error("Error updating password:", error);
            toast.error(
              error instanceof Error
                ? error.message
                : "Failed to update password"
            );
            throw error;
          } finally {
            setIsSaving(false);
          }
        }}
        onCancel={() => {
          setEditingFields((prev) => {
            const newSet = new Set(prev);
            newSet.delete("password");
            return newSet;
          });
        }}
      />

      {/* Delete Profile */}
      <div className="border-gray-200 flex items-center justify-between">
        <label className="text-sm font-medium text-red-600">
          Delete Profile:
        </label>
        <button
          type="button"
          onClick={() => setShowDeleteModal(true)}
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
      <DeleteProfileModal
        isOpen={showDeleteModal}
        isDeleting={isDeleting}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteProfile}
      />
      <ProfilePreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        driver={previewData ?? buildPreviewDriverData()}
      />
    </div>
  );
};

export default ProfilePage;
