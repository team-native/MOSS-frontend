import { useEffect, useRef, useState } from "react";
import { apiRequest, getAssetUrl } from "../../api/client";
import { businessPlacePath } from "../../api/business";

const facilityOptions = [
  ["OUTLETS", "콘센트"],
  ["WIFI", "와이파이"],
  ["OUTSIDE_FOOD", "외부 음식"],
  ["STUDY_ROOM", "스터디룸"],
  ["PRINTER", "프린터"],
  ["LOCKER", "사물함"],
  ["PARKING", "주차"],
  ["BEVERAGES", "음료 제공"],
  ["LAPTOP", "노트북"],
  ["CALL_ROOM", "통화룸"],
];

const typeOptions = [
  ["STUDY_CAFE", "스터디카페"],
  ["CAFE", "카페"],
  ["LIBRARY", "도서관"],
  ["OTHER", "기타"],
];

const ageOptions = [
  ["ALL_AGES", "연령 제한 없음"],
  ["HIGH_SCHOOL_AND_ABOVE", "고등학생 이상"],
  ["ADULT_ONLY", "성인 전용"],
];

const noiseOptions = [
  ["QUIET", "조용"],
  ["NORMAL", "보통"],
  ["TALK", "대화 가능"],
];

const callOptions = [
  ["NOT_ALLOWED", "통화 불가"],
  ["ROOM_ONLY", "통화룸에서 가능"],
  ["ALLOWED", "통화 가능"],
];

const inputStyle =
  "mt-2 w-full rounded-xl border border-[#E2E8E2] bg-white px-4 py-3 text-sm text-[#34463D] outline-none focus:border-[#4E7160]";

const labelStyle = "block text-sm font-semibold text-[#283A31]";

const emptyProduct = { name: "", price: "", status: "VISIBLE" };

export default function StorePage() {
  const photoInput = useRef(null);
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [photoList, setPhotoList] = useState(null);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingProduct, setEditingProduct] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function initialize() {
      try {
        const [storeResponse, productResponse, photoResponse] =
          await Promise.all([
            apiRequest(businessPlacePath()),
            apiRequest(businessPlacePath("/products")),
            apiRequest(businessPlacePath("/photos")),
          ]);
        if (cancelled) return;
        setStore({
          ...storeResponse,
          contactNumber: storeResponse.contactNumber || "",
          description: storeResponse.description || "",
          operatingHours: storeResponse.operatingHours || "",
          holidays: storeResponse.holidays || "",
        });
        setProducts(productResponse);
        setPhotoList(photoResponse);
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "매장 정보를 불러오지 못했습니다.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    initialize();
    return () => {
      cancelled = true;
    };
  }, []);

  function updateStore(field, value) {
    setStore((current) => ({ ...current, [field]: value }));
  }

  function toggleFacility(facility) {
    setStore((current) => ({
      ...current,
      facilities: current.facilities.includes(facility)
        ? current.facilities.filter((item) => item !== facility)
        : [...current.facilities, facility],
    }));
  }

  async function saveStore(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSaving(true);
    try {
      const requestBody = {
        name: store.name.trim(),
        address: store.address.trim(),
        placeType: store.placeType,
        latitude: Number(store.latitude),
        longitude: Number(store.longitude),
        contactNumber: store.contactNumber.trim() || null,
        description: store.description.trim() || null,
        operatingHours: store.operatingHours.trim() || null,
        holidays: store.holidays.trim() || null,
        minimumHourlyPrice: Number(store.minimumHourlyPrice),
        maximumHourlyPrice: Number(store.maximumHourlyPrice),
        ageRestriction: store.ageRestriction,
        preferredAgeGroups: store.preferredAgeGroups,
        noiseLevel: store.noiseLevel,
        callAvailability: store.callAvailability,
        facilities: store.facilities,
      };
      const updatedStore = await apiRequest(businessPlacePath(), {
        method: "PUT",
        body: requestBody,
      });
      setStore((current) => ({ ...current, ...updatedStore }));
      setMessage("매장 정보를 저장했습니다.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "매장 정보를 저장하지 못했습니다.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function startProductEdit(product) {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      price: String(product.price),
      status: product.status,
    });
  }

  function resetProductForm() {
    setEditingProduct(null);
    setProductForm(emptyProduct);
  }

  async function saveProduct(event) {
    event.preventDefault();
    const requestBody = {
      name: productForm.name.trim(),
      price: Number(productForm.price),
      status: productForm.status,
      sortOrder: editingProduct?.sortOrder ?? products.length,
    };
    try {
      await apiRequest(
        editingProduct
          ? businessPlacePath(`/products/${encodeURIComponent(editingProduct.id)}`)
          : businessPlacePath("/products"),
        {
          method: editingProduct ? "PUT" : "POST",
          body: requestBody,
        },
      );
      setProducts(await apiRequest(businessPlacePath("/products")));
      resetProductForm();
      setErrorMessage("");
      setMessage("이용권 정보를 저장했습니다.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "이용권을 저장하지 못했습니다.",
      );
    }
  }

  async function deleteProduct(productId) {
    if (!window.confirm("이 상품을 삭제하시겠습니까?")) return;
    try {
      await apiRequest(
        businessPlacePath(`/products/${encodeURIComponent(productId)}`),
        { method: "DELETE" },
      );
      setProducts((current) =>
        current.filter((product) => product.id !== productId),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "이용권을 삭제하지 못했습니다.",
      );
    }
  }

  async function uploadPhoto(event, isRepresentative) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("photo", file);
    try {
      await apiRequest(
        businessPlacePath(
          isRepresentative ? "/photos/representative" : "/photos",
        ),
        {
          method: isRepresentative ? "PUT" : "POST",
          body: formData,
        },
      );
      const response = await apiRequest(businessPlacePath("/photos"));
      setPhotoList(response);
      setErrorMessage("");
      setMessage("매장 사진을 저장했습니다.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "사진을 저장하지 못했습니다.",
      );
    } finally {
      event.target.value = "";
    }
  }

  async function deletePhoto(photoId) {
    if (!window.confirm("이 사진을 삭제하시겠습니까?")) return;
    try {
      await apiRequest(
        businessPlacePath(`/photos/${encodeURIComponent(photoId)}`),
        { method: "DELETE" },
      );
      setPhotoList(await apiRequest(businessPlacePath("/photos")));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "사진을 삭제하지 못했습니다.",
      );
    }
  }

  async function toggleVisibility() {
    try {
      const publiclyVisible = !photoList.publiclyVisible;
      await apiRequest(businessPlacePath("/visibility"), {
        method: "PATCH",
        body: { publiclyVisible },
      });
      setPhotoList((current) => ({ ...current, publiclyVisible }));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "공개 상태를 변경하지 못했습니다.",
      );
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#F7F5ED] px-6 py-16 text-sm text-[#7B867D]">
        매장 정보를 불러오는 중입니다.
      </main>
    );
  }

  if (!store || !photoList) {
    return (
      <main className="min-h-screen bg-[#F7F5ED] px-6 py-16">
        <p role="alert" className="text-sm text-[#9B493F]">
          {errorMessage || "매장 정보를 찾을 수 없습니다."}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F5ED] px-6 pb-16 pt-[52px] md:px-[72px]">
      <div className="mx-auto max-w-[1296px]">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[11px] font-bold text-[#527563]">
              STORE MANAGEMENT
            </p>
            <h1 className="text-3xl font-bold text-[#1E3329]">매장 정보 관리</h1>
            <p className="mt-3 text-sm text-[#7B867D]">
              매장 정보, 상품, 사진을 관리할 수 있습니다.
            </p>
          </div>
          <button
            form="store-form"
            type="submit"
            disabled={isSaving}
            className="rounded-xl bg-[#294B3D] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            {isSaving ? "저장 중..." : "변경사항 저장"}
          </button>
        </div>

        {errorMessage && (
          <p role="alert" className="mb-4 text-sm text-[#9B493F]">
            {errorMessage}
          </p>
        )}
        {message && (
          <p role="status" className="mb-4 text-sm text-[#29483B]">
            {message}
          </p>
        )}

        <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-[#4E7160] p-5 text-white">
          <div>
            <span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-[#294B3D]">
              {photoList.publiclyVisible ? "공개 중" : "비공개"}
            </span>
            <h2 className="mt-3 font-bold">{store.name}</h2>
            <p className="mt-1 text-xs text-[#D5E0D8]">{store.address}</p>
          </div>
          <button
            type="button"
            onClick={toggleVisibility}
            className="rounded-xl bg-white px-5 py-3 text-xs font-bold text-[#294B3D]"
          >
            {photoList.publiclyVisible ? "매장 비공개" : "매장 공개"}
          </button>
        </section>

        <form id="store-form" onSubmit={saveStore}>
          <section className="rounded-[22px] border border-[#E3E8E2] bg-white p-6">
            <h2 className="mb-5 text-lg font-bold text-[#263A30]">기본 정보</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={labelStyle}>
                매장명
                <input
                  required
                  maxLength={150}
                  className={inputStyle}
                  value={store.name}
                  onChange={(event) => updateStore("name", event.target.value)}
                />
              </label>
              <label className={labelStyle}>
                공간 유형
                <select
                  className={inputStyle}
                  value={store.placeType}
                  onChange={(event) => updateStore("placeType", event.target.value)}
                >
                  {typeOptions.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <label className={`${labelStyle} sm:col-span-2`}>
                주소
                <input
                  required
                  maxLength={500}
                  className={inputStyle}
                  value={store.address}
                  onChange={(event) => updateStore("address", event.target.value)}
                />
              </label>
              <label className={`${labelStyle} sm:col-span-2`}>
                매장 소개
                <textarea
                  maxLength={3000}
                  rows={4}
                  className={inputStyle}
                  value={store.description}
                  onChange={(event) => updateStore("description", event.target.value)}
                />
              </label>
              <label className={labelStyle}>
                전화번호
                <input
                  maxLength={30}
                  className={inputStyle}
                  value={store.contactNumber}
                  onChange={(event) => updateStore("contactNumber", event.target.value)}
                />
              </label>
              <label className={labelStyle}>
                운영 시간
                <input
                  maxLength={1000}
                  className={inputStyle}
                  value={store.operatingHours}
                  onChange={(event) => updateStore("operatingHours", event.target.value)}
                  placeholder="예: 매일 09:00-22:00"
                />
              </label>
              <label className={labelStyle}>
                휴무일
                <input
                  maxLength={500}
                  className={inputStyle}
                  value={store.holidays}
                  onChange={(event) => updateStore("holidays", event.target.value)}
                />
              </label>
              <label className={labelStyle}>
                위도
                <input
                  required
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  className={inputStyle}
                  value={store.latitude}
                  onChange={(event) => updateStore("latitude", event.target.value)}
                />
              </label>
              <label className={labelStyle}>
                경도
                <input
                  required
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  className={inputStyle}
                  value={store.longitude}
                  onChange={(event) => updateStore("longitude", event.target.value)}
                />
              </label>
              <label className={labelStyle}>
                최저 시간당 가격
                <input
                  required
                  type="number"
                  min="0"
                  className={inputStyle}
                  value={store.minimumHourlyPrice}
                  onChange={(event) => updateStore("minimumHourlyPrice", event.target.value)}
                />
              </label>
              <label className={labelStyle}>
                최고 시간당 가격
                <input
                  required
                  type="number"
                  min="0"
                  className={inputStyle}
                  value={store.maximumHourlyPrice}
                  onChange={(event) => updateStore("maximumHourlyPrice", event.target.value)}
                />
              </label>
              <label className={labelStyle}>
                연령 제한
                <select
                  className={inputStyle}
                  value={store.ageRestriction}
                  onChange={(event) => updateStore("ageRestriction", event.target.value)}
                >
                  {ageOptions.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <label className={labelStyle}>
                소음 정도
                <select
                  className={inputStyle}
                  value={store.noiseLevel}
                  onChange={(event) => updateStore("noiseLevel", event.target.value)}
                >
                  {noiseOptions.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
              <label className={labelStyle}>
                통화 정책
                <select
                  className={inputStyle}
                  value={store.callAvailability}
                  onChange={(event) => updateStore("callAvailability", event.target.value)}
                >
                  {callOptions.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
            </div>

            <fieldset className="mt-6">
              <legend className="text-sm font-bold text-[#283A31]">시설</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {facilityOptions.map(([value, label]) => (
                  <label
                    key={value}
                    className="flex items-center gap-2 rounded-full border border-[#E2E8E2] px-3 py-2 text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={store.facilities.includes(value)}
                      onChange={() => toggleFacility(value)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>
        </form>

        <section className="mt-5 rounded-[22px] border border-[#E3E8E2] bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-[#263A30]">이용권 / 상품</h2>
          <div className="space-y-2">
            {products.map((product) => (
              <article
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#EDF1E9] px-4 py-3"
              >
                <div>
                  <strong className="text-sm text-[#34463D]">{product.name}</strong>
                  <p className="mt-1 text-xs text-[#527563]">
                    {product.price.toLocaleString()}원 · {product.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startProductEdit(product)}
                    className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#385846]"
                  >
                    수정
                  </button>
                  <button
                    onClick={() => deleteProduct(product.id)}
                    className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#A36B5D]"
                  >
                    삭제
                  </button>
                </div>
              </article>
            ))}
            {products.length === 0 && (
              <p className="text-sm text-[#829087]">등록된 상품이 없습니다.</p>
            )}
          </div>
          <form onSubmit={saveProduct} className="mt-5 grid gap-3 sm:grid-cols-4">
            <input
              required
              minLength={1}
              maxLength={20}
              placeholder="상품명"
              value={productForm.name}
              onChange={(event) =>
                setProductForm((current) => ({ ...current, name: event.target.value }))
              }
              className="rounded-xl border border-[#E2E8E2] px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              min="0"
              max="1000000"
              placeholder="가격"
              value={productForm.price}
              onChange={(event) =>
                setProductForm((current) => ({ ...current, price: event.target.value }))
              }
              className="rounded-xl border border-[#E2E8E2] px-3 py-2 text-sm"
            />
            <select
              value={productForm.status}
              onChange={(event) =>
                setProductForm((current) => ({ ...current, status: event.target.value }))
              }
              className="rounded-xl border border-[#E2E8E2] bg-white px-3 py-2 text-sm"
            >
              <option value="VISIBLE">노출</option>
              <option value="HIDDEN">숨김</option>
              <option value="SOLD_OUT">품절</option>
            </select>
            <div className="flex gap-2">
              {editingProduct && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="flex-1 rounded-xl border border-[#E2E8E2] px-3 py-2 text-xs font-bold"
                >
                  취소
                </button>
              )}
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#294B3D] px-3 py-2 text-xs font-bold text-white"
              >
                {editingProduct ? "수정 저장" : "상품 추가"}
              </button>
            </div>
          </form>
        </section>

        <section className="mt-5 rounded-[22px] border border-[#E3E8E2] bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#263A30]">매장 사진</h2>
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer rounded-xl border border-[#E2E8E2] px-4 py-2 text-xs font-bold text-[#385846]">
                대표 사진 변경
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => uploadPhoto(event, true)}
                />
              </label>
              <label className="cursor-pointer rounded-xl bg-[#294B3D] px-4 py-2 text-xs font-bold text-white">
                사진 추가
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => uploadPhoto(event, false)}
                />
              </label>
            </div>
          </div>
          {photoList.representativePhoto && (
            <figure className="mb-4 max-w-sm">
              <img
                src={getAssetUrl(photoList.representativePhoto.url)}
                alt="매장 대표 사진"
                className="aspect-video w-full rounded-xl object-cover"
              />
              <figcaption className="mt-1 text-xs text-[#829087]">대표 사진</figcaption>
            </figure>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photoList.photos.map((photo) => (
              <figure key={photo.id} className="relative">
                <img
                  src={getAssetUrl(photo.url)}
                  alt={photo.originalFilename || "매장 사진"}
                  className="aspect-square w-full rounded-xl object-cover"
                />
                <button
                  onClick={() => deletePhoto(photo.id)}
                  className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-xs text-[#A36B5D]"
                  aria-label="사진 삭제"
                >
                  삭제
                </button>
              </figure>
            ))}
          </div>
          {!photoList.representativePhoto && photoList.photos.length === 0 && (
            <p className="text-sm text-[#829087]">등록된 사진이 없습니다.</p>
          )}
        </section>
      </div>
    </main>
  );
}
